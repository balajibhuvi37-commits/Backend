
import express from 'express'

const router = express.Router()

let students = [
    { id: 1, name: 'Arun', age: 21 },
    { id: 2, name: 'Bala', age: 22 },
    { id: 3, name: 'Kumar', age: 23 }
]


router.get('/students', (req, res) => {
    res.send(students)
})


router.post('/students', (req, res) => {
    const newStudent = {
        id: students.length + 1,
        name: req.body.name,
        age: req.body.age
    }

    students.push(newStudent)

    res.send({
        message: 'Student Added Successfully',
        data: newStudent
    })
})


router.get('/students/:id', (req, res) => {
    const student = students.find(
        (item) => item.id === Number(req.params.id)
    )

    res.send(student || { message: 'Student Not Found' })
})


router.delete('/students/:id', (req, res) => {
    const id = Number(req.params.id)

    students = students.filter((item) => item.id !== id)

    res.send({
        message: 'Student Deleted Successfully'
    })
})

export default router
