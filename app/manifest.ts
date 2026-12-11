import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ilife-charger - FAST. CLEAN. ALWAYS ON.",
    short_name: "ilife-charger",
    description:
      "ilifecharge แอปพลิเคชันชาร์จรถยนต์ไฟฟ้าอัจฉริยะ รองรับ LINE LIFF, ชำระเงิน PromptPay และระบบแจ้งปัญหาผ่าน LINE Official Account",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#2b8fd9",
    orientation: "portrait",
    icons: [
      {
        src: "/ilifecharge-icon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
