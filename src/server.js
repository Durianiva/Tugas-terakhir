require("dotenv").config();
const app = require("./app");
const { testConnection } = require("./config/db");

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await testConnection(); 
    app.listen(PORT, () => {
      console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
      console.log(`   Base URL API: http://localhost:${PORT}/api`);
    });
  } catch (err) {
    console.error("❌ Gagal konek ke database. Cek konfigurasi .env kamu.");
    console.error(err.message);
    process.exit(1);
  }
})();
