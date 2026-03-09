var express = require("express");
var router = express.Router();

const { upload } = require("../helper/upload");

const Cmain = require("../controller/main-controller");
const Cconvert = require("../controller/convert-controller");

// MAIN
router.get("/", Cmain.getHome);

// Convert
router.post("/convert/excel", upload.single("geojson"), Cconvert.convert_excel);
router.post("/convert/mysql/desa", upload.single("geojson"), Cconvert.convert_tb_desa);
router.post("/convert/mysql/kecamatan", upload.single("geojson"), Cconvert.convert_tb_kecamatan);

module.exports = router;
