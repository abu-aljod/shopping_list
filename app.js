const express = require("express");
const items = require('./fakeDB');
const errorHandling = require('./error')

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

app.use(express.json());

app.get('/', (req, res) => {
    res.sendFile('./views/index.html', { root: __dirname });
});

app.get('/items', (req, res, next) => {
    try {
        if (!items) throw new errorHandling("No items found", 400)
        return res.json(items)
    } catch (e) {
        next(e);
    }
});

app.get('/shoppingList', (req, res) => {
  res.render('shoppingList', { items });
});

app.get('/add', (req, res) => {
    res.sendFile('./views/add.html', { root: __dirname });
});

app.post('/items', (req, res, next) => {
    try {
        let name = req.body.name;
        let qty = req.body.qty ? Number(req.body.qty) : 1
        let description = req.body.description || "Buy this number of this item";
        
        if(!name || req.body.price === undefined || req.body.price === "") {
            throw new errorHandling("Some information are missing", 403);
        }
        let price = Number(req.body.price);

        if (Number.isNaN(price)) {
            throw new errorHandling("Price must be a valid number", 400);
        }

        let newItem = {
            name: name,
            price: price,
            qty: qty,
            description: description
        };

        items.push(newItem);

        return res.json({added: newItem})

    } catch(e) {
        next(e);
    }
});

app.get('/items/:name', (req, res, next) => {
    try {
        const itemName = req.params.name;

        if(!itemName) {
            throw new errorHandling("Something went wrong", 400)
        }

        const itemIndex = items.findIndex(item => item.name === itemName);

        if(itemIndex === -1) {
            throw new errorHandling("Item was not found", 404)
        }

        res.json(items[itemIndex]);
    } catch(e) {
        next(e);
    }
});

app.get('/update/:name', (req, res, next) => {
  try {
    const item = items.find(i => i.name === req.params.name);
    if (!item) throw new errorHandling("Item was not found", 404);
    res.render('update', { item });
  } catch (e) {
    next(e);
  }
});

app.patch('/items/:name', (req, res, next) => {
    try {
        const foundItem = items.find(i => i.name === req.params.name);

        if (!foundItem) throw new errorHandling("Item was not found", 404);

        let newName = req.body.name;
        let newQty = req.body.qty;
        let newDescription = req.body.description;
        
        let newPrice = undefined;
        if (req.body.price !== undefined && req.body.price !== "") {
            newPrice = Number(req.body.price);
    
            if (Number.isNaN(newPrice)) {
                throw new errorHandling("Price must be a valid number", 400);
            }
        }
        
        newName ? foundItem.name = newName : null;
        newPrice !== undefined  ? foundItem.price = newPrice  : null;
        newQty ? foundItem.qty = Number(newQty) : null;
        newDescription !== undefined ? foundItem.description = newDescription : null;

        return res.json({updated: foundItem});

    } catch(e) {
        next(e);
    }
});

app.delete('/items/:name', (req, res, next) => {
    try {
        let itemIndex = items.findIndex(item => item.name === req.params.name);

        if(itemIndex === -1) throw new errorHandling("Item was not found", 404);

        items.splice(itemIndex, 1);

        return res.json({message: "Deleted"})
    } catch(e) {
        next(e);
    }
});

app.use((error, req, res, next) => {
    const status = error.status || 500;
    console.error(error.msg)
   return res.status(status).json({ error: error.msg });
});

if (require.main === module) {
    app.listen(3000, () => {
        console.log('You could view your website on port 3000');
    });
}