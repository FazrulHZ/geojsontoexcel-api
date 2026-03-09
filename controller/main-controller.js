const getHome = async (req, res) => {
  res.json({
    message: "Hai, Apakah Anda Tersesat? :)",
  });
};

module.exports = {
  getHome,
};
