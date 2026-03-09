const fs = require("fs");
const path = require("path");
const { geojsonToExcelBuffer, polygonToWKT } = require("../helper/convgeo.js");

const response = require("../helper/response");
const connection = require("../helper/connection");

const convert_excel = async (req, res) => {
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
      file: outputPath, // optional kalau mau tahu lokasi file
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

const convert_tb_desa = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "File GeoJSON wajib diupload" });
    }

    const filePath = req.file.path;

    const rawData = fs.readFileSync(filePath, "utf-8");
    const geojson = JSON.parse(rawData);

    let success = 0;

    for (const feature of geojson.features) {
      const properties = feature.properties || {};
      const geometry = feature.geometry || {};

      if (!geometry) {
        console.log("Geometry kosong:", properties.code);
        continue;
      }

      const wkt = polygonToWKT(geometry.coordinates);

      const code = properties.code;

      const parts = code.split(".");

      const kabupaten_kota = parts.slice(0, 2).join(".");
      const kecamatan = parts.slice(0, 3).join(".");

      const insert = await new Promise((resolve) => {
        connection.query(
          `INSERT INTO tb_desa (kabupaten_kota, kecamatan, code, name, level, geom) VALUES (?, ?, ?, ?, ?, ST_GeomFromGeoJSON(?))`,
          [
            kabupaten_kota,
            kecamatan,
            properties.code,
            properties.name,
            properties.level,
            JSON.stringify(feature.geometry),
          ],
          function (error, rows, field) {
            if (error) {
              console.log(error);
              resolve(false);
            } else {
              resolve(true);
            }
          },
        );
      });

      if (insert) {
        success++;
      }
    }

    // Hapus file upload geojson
    fs.unlinkSync(filePath);

    return res.json({
      message: "Polygon berhasil disimpan",
      total_insert: success,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Terjadi kesalahan server",
    });
  }
};

const convert_tb_kecamatan = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "File GeoJSON wajib diupload" });
    }

    const filePath = req.file.path;

    const rawData = fs.readFileSync(filePath, "utf-8");
    const geojson = JSON.parse(rawData);

    let success = 0;

    for (const feature of geojson.features) {
      const properties = feature.properties || {};
      const geometry = feature.geometry || {};

      if (!geometry) {
        console.log("Geometry kosong:", properties.code);
        continue;
      }

      const wkt = polygonToWKT(geometry.coordinates);

      const code = properties.code;

      const parts = code.split(".");

      const kabupaten_kota = parts.slice(0, 2).join(".");

      const insert = await new Promise((resolve) => {
        connection.query(
          `INSERT INTO tb_desa (kabupaten_kota, code, name, level, geom) VALUES (?, ?, ?, ?, ST_GeomFromGeoJSON(?))`,
          [
            kabupaten_kota,
            properties.code,
            properties.name,
            properties.level,
            JSON.stringify(feature.geometry),
          ],
          function (error, rows, field) {
            if (error) {
              console.log(error);
              resolve(false);
            } else {
              resolve(true);
            }
          },
        );
      });

      if (insert) {
        success++;
      }
    }

    // Hapus file upload geojson
    fs.unlinkSync(filePath);

    return res.json({
      message: "Polygon berhasil disimpan",
      total_insert: success,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Terjadi kesalahan server",
    });
  }
};

module.exports = {
  convert_excel,
  convert_tb_desa,
  convert_tb_kecamatan,
};
