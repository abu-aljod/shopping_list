const express = require("express");

const app = express();

app.get('/', (req, res) => {
    return res.send("<h1>Welcome to Your Shopping List!</h1>");
})

app.use((req, res) => {
   return res.status(404).json({ error: "Something went wrong; a page might not be found" });
});

if (require.main === module) {
    app.listen(3000, () => {
        console.log('You could view your website on port 3000');
    });
}