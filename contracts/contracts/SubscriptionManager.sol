// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract SubscriptionManager is Ownable, ReentrancyGuard {
    address public treasury;
    uint256 public feeBps = 50; // 0.5%

    struct Authorization {
        address payer;
        address merchant;
        address token;
        uint256 amountPerPeriod;
        uint256 maxTotal;
        uint256 totalPaid;
        uint256 intervalSeconds;
        uint256 lastExecuted;
        uint256 expiryTimestamp;
        uint256 nativeBalance; // For native MON subscriptions
        bool active;
    }

    mapping(bytes32 => Authorization) public authorizations;

    event AuthorizationCreated(
        bytes32 indexed authId,
        address indexed payer,
        address indexed merchant,
        uint256 amount,
        uint256 interval
    );

    event PaymentExecuted(
        bytes32 indexed authId,
        uint256 amount,
        uint256 timestamp
    );

    event AuthorizationRevoked(
        bytes32 indexed authId,
        address indexed payer
    );

    event NativeFundsDeposited(bytes32 indexed authId, uint256 amount);

    constructor(address _treasury) Ownable(msg.sender) {
        require(_treasury != address(0), "Invalid treasury address");
        treasury = _treasury;
    }

    function authorize(
        bytes32 authId,
        address merchant,
        address token,
        uint256 amountPerPeriod,
        uint256 maxTotal,
        uint256 intervalSeconds,
        uint256 expiryTimestamp
    ) external payable {
        require(authorizations[authId].payer == address(0), "AuthId already used");
        require(merchant != address(0), "Invalid merchant");
        require(amountPerPeriod > 0, "Invalid amount");
        require(intervalSeconds > 0, "Invalid interval");
        require(expiryTimestamp > block.timestamp, "Invalid expiry");

        authorizations[authId] = Authorization({
            payer: msg.sender,
            merchant: merchant,
            token: token,
            amountPerPeriod: amountPerPeriod,
            maxTotal: maxTotal,
            totalPaid: 0,
            intervalSeconds: intervalSeconds,
            lastExecuted: 0,
            expiryTimestamp: expiryTimestamp,
            nativeBalance: msg.value,
            active: true
        });

        emit AuthorizationCreated(authId, msg.sender, merchant, amountPerPeriod, intervalSeconds);
        if (msg.value > 0) {
            emit NativeFundsDeposited(authId, msg.value);
        }
    }

    function deposit(bytes32 authId) external payable {
        require(authorizations[authId].active, "Authorization not active");
        authorizations[authId].nativeBalance += msg.value;
        emit NativeFundsDeposited(authId, msg.value);
    }

    function executePayment(bytes32 authId) external nonReentrant {
        Authorization storage auth = authorizations[authId];
        require(auth.active, "Authorization not active");
        require(block.timestamp < auth.expiryTimestamp, "Authorization expired");
        require(
            auth.lastExecuted == 0 || block.timestamp >= auth.lastExecuted + auth.intervalSeconds,
            "Execution too early"
        );
        require(auth.totalPaid + auth.amountPerPeriod <= auth.maxTotal, "Max total exceeded");

        uint256 fee = (auth.amountPerPeriod * feeBps) / 10000;
        uint256 merchantAmount = auth.amountPerPeriod - fee;

        if (auth.token == address(0)) {
            require(auth.nativeBalance >= auth.amountPerPeriod, "Insufficient native balance in vault");
            
            auth.nativeBalance -= auth.amountPerPeriod;
            
            (bool successMerchant, ) = auth.merchant.call{value: merchantAmount}("");
            require(successMerchant, "Merchant transfer failed");
            
            if (fee > 0) {
                (bool successTreasury, ) = treasury.call{value: fee}("");
                require(successTreasury, "Treasury transfer failed");
            }
        } else {
            // ERC20 Logic
            require(IERC20(auth.token).balanceOf(auth.payer) >= auth.amountPerPeriod, "Insufficient balance");
            require(IERC20(auth.token).allowance(auth.payer, address(this)) >= auth.amountPerPeriod, "Insufficient allowance");

            IERC20(auth.token).transferFrom(auth.payer, auth.merchant, merchantAmount);
            if (fee > 0) {
                IERC20(auth.token).transferFrom(auth.payer, treasury, fee);
            }
        }

        auth.totalPaid += auth.amountPerPeriod;
        auth.lastExecuted = block.timestamp;

        emit PaymentExecuted(authId, auth.amountPerPeriod, block.timestamp);
    }

    function revoke(bytes32 authId) external {
        require(msg.sender == authorizations[authId].payer, "Only payer can revoke");
        authorizations[authId].active = false;
        
        // Refund remaining native balance if any
        if (authorizations[authId].nativeBalance > 0) {
            uint256 refund = authorizations[authId].nativeBalance;
            authorizations[authId].nativeBalance = 0;
            (bool success, ) = msg.sender.call{value: refund}("");
            require(success, "Refund failed");
        }
        
        emit AuthorizationRevoked(authId, msg.sender);
    }

    function canExecute(bytes32 authId) external view returns (bool) {
        Authorization storage auth = authorizations[authId];
        if (!auth.active) return false;
        if (block.timestamp >= auth.expiryTimestamp) return false;
        if (auth.lastExecuted != 0 && block.timestamp < auth.lastExecuted + auth.intervalSeconds) return false;
        if (auth.totalPaid + auth.amountPerPeriod > auth.maxTotal) return false;
        
        if (auth.token == address(0)) {
            return auth.nativeBalance >= auth.amountPerPeriod;
        } else {
            if (IERC20(auth.token).balanceOf(auth.payer) < auth.amountPerPeriod) return false;
            if (IERC20(auth.token).allowance(auth.payer, address(this)) < auth.amountPerPeriod) return false;
        }

        return true;
    }

    function setTreasury(address _treasury) external onlyOwner {
        require(_treasury != address(0), "Invalid treasury address");
        treasury = _treasury;
    }

    function setFeeBps(uint256 _feeBps) external onlyOwner {
        require(_feeBps <= 1000, "Fee too high"); 
        feeBps = _feeBps;
    }
}
