
import express from 'express'

const router = express.Router()

let products = [
    { id: 1, name: 'iPhone', category: 'mobile', price: 70000 },
    { id: 2, name: 'Samsung', category: 'mobile', price: 50000 },
    { id: 3, name: 'HP Laptop', category: 'laptop', price: 60000 }
]

router.get('/products', (req, res) => {
    res.send(products)
})


router.get('/products/:id', (req, res) => {
    const product = products.find(
        (item) => item.id === Number(req.params.id)
    )

    res.send(product || { message: 'Product Not Found' })
})


router.get('/products/category', (req, res) => {
    const category = req.query.category

    const result = products.filter(
        (item) => item.category === category
    )

    res.send(result)
})


router.post('/products', (req, res) => {
    const newProduct = {
        id: products.length + 1,
        name: req.body.name,
        category: req.body.category,
        price: req.body.price
    }

    products.push(newProduct)

    res.send({
        message: 'Product Added Successfully',
        data: newProduct
    })
})

export default router
