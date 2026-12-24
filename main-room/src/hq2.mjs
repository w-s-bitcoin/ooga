// My HQ 2 preset. Keep the shelf clear for the writing-desk study.
// Print a proposal only. OBL validates it and supplies the furniture.
const room = {
  format: 1,
  room: "10.915214,-7,20.528532",
  palette: "cedar",
  lighting: "amber",
  furniture: "writing-desk",
  art: "none",
  rug: "diamond",
  shelf: ["none", "none", "none"],
  welcome: "Welcome"
};

// Preserve the compact shelf line in my published file.
const shelf = "[" + room.shelf.map(item => JSON.stringify(item)).join(", ") + "]";
const lines = Object.entries(room).map(([key, value]) =>
  "  " + JSON.stringify(key) + ": " + (key === "shelf" ? shelf : JSON.stringify(value)));
console.log("{\n" + lines.join(",\n") + "\n}");
