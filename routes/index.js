var express = require("express");
var router = express.Router();

const { upload } = require("../helper/upload");

const Cmain = require("../controller/main-controller");
const Cconvert = require("../controller/convert-controller");

// MAIN
router.get("/", Cmain.getHome);

// Convert
router.post("/convert/file", upload.single("geojson"), Cconvert.convert_file);

module.exports = router;
