import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Necesario para la imagen de producción: empaqueta un servidor autónomo
  // con sólo las dependencias que realmente se usan.
  output: "standalone",
};

export default nextConfig;
