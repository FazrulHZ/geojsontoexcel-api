const XLSX = require("xlsx");

const geojsonToExcelBuffer = (geojson) => {
  if (!geojson.features || !Array.isArray(geojson.features)) {
    throw new Error("Format GeoJSON tidak valid");
  }

  const rows = geojson.features.map((feature) => {
    const properties = feature.properties || {};
    const geometry = feature.geometry || {};

    let row = { ...properties };

    row.geometry_type = geometry.type || "";
    row.coordinates = JSON.stringify(geometry.coordinates || "");

    // Jika Point → pisahkan longitude & latitude
    if (geometry.type === "Point" && geometry.coordinates) {
      row.longitude = geometry.coordinates[0];
      row.latitude = geometry.coordinates[1];
    }

    return row;
  });

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Data");

  return XLSX.write(workbook, {
    type: "buffer",
    bookType: "xlsx",
  });
};

const polygonToWKT = (coordinates) => {
  const ring = coordinates[0]
    .map(coord => `${coord[0]} ${coord[1]}`)
    .join(",");

  return `POLYGON((${ring}))`;
};

module.exports = {
  geojsonToExcelBuffer,
  polygonToWKT
};