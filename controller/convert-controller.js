const fs = require("fs");
const path = require("path");
const { geojsonToExcelBuffer } = require("../helper/convgeo.js");

const convert_file = async (req, res) => {
  const role = req.user; // tetap seperti gaya kamu

  try {
    if (!req.file) {
      return res.status(400).json({ message: "File GeoJSON wajib diupload" });
    }

    const filePath = req.file.path;

    const rawData = fs.readFileSync(filePath, "utf-8");
    const geojson = JSON.parse(rawData);

    const excelBuffer = geojsonToExcelBuffer(geojson);

    // Simpan hasil Excel ke folder
    const outputPath = path.join("public/geojson", `output-${Date.now()}.xlsx`);
    fs.writeFileSync(outputPath, excelBuffer);

    // Hapus file upload geojson
    fs.unlinkSync(filePath);

    return res.status(200).json({
      message: "Berhasil convert",
      file: outputPath // optional kalau mau tahu lokasi file
    });

  } catch (error) {
    console.error(error);

    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    return res.status(500).json({
      message: "Terjadi kesalahan server",
    });
  }
};

module.exports = {
  convert_file,
};
