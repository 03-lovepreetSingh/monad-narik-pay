// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract PaymentGateway is Ownable, ReentrancyGuard {
    address public treasury;
    uint256 public feeBps = 50; // 0.5%
    mapping(address => bool) public supportedTokens;

    event PaymentReceived(
        address indexed merchant,
        address indexed payer,
        uint256 amount,
        address token,
        uint256 timestamp
    );

    constructor(address _treasury) Ownable(msg.sender) {
        require(_treasury != address(0), "Invalid treasury address");
        treasury = _treasury;
    }

    function addToken(address _token) external onlyOwner {
        require(_token != address(0), "Invalid token address");
        supportedTokens[_token] = true;
    }

    function removeToken(address _token) external onlyOwner {
        supportedTokens[_token] = false;
    }

    function setTreasury(address _treasury) external onlyOwner {
        require(_treasury != address(0), "Invalid treasury address");
        treasury = _treasury;
    }

    function setFeeBps(uint256 _feeBps) external onlyOwner {
        require(_feeBps <= 1000, "Fee too high"); // Max 10%
        feeBps = _feeBps;
    }

    function pay(address merchant, uint256 amount, address token) external payable nonReentrant {
        require(amount > 0, "Amount must be greater than 0");
        require(merchant != address(0), "Invalid merchant address");

        uint256 fee = (amount * feeBps) / 10000;
        uint256 merchantAmount = amount - fee;

        if (token == address(0)) {
            require(msg.value >= amount, "Insufficient MON sent");
            
            (bool successMerchant, ) = merchant.call{value: merchantAmount}("");
            require(successMerchant, "Merchant transfer failed");
            
            if (fee > 0) {
                (bool successTreasury, ) = treasury.call{value: fee}("");
                require(successTreasury, "Treasury transfer failed");
            }

            // Refund excess if any
            if (msg.value > amount) {
                (bool successRefund, ) = msg.sender.call{value: msg.value - amount}("");
                require(successRefund, "Refund failed");
            }
        } else {
            require(supportedTokens[token], "Token not supported");
            IERC20(token).transferFrom(msg.sender, merchant, merchantAmount);
            if (fee > 0) {
                IERC20(token).transferFrom(msg.sender, treasury, fee);
            }
        }

        emit PaymentReceived(merchant, msg.sender, amount, token, block.timestamp);
    }
}
