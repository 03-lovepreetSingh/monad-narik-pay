import QRCode from "qrcode";

export async function generateQR(data: string): Promise<string> {
  try {
    return await QRCode.toDataURL(data, {
      width: 256,
      margin: 2,
      errorCorrectionLevel: "M",
    });
  } catch (err) {
    console.error("QR Generation Error:", err);
    throw err;
  }
}
