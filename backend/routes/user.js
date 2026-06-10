const express = require("express");
const z = require("zod");
const { User, Account } = require("../db");
const jwt = require("jsonwebtoken");
const JWT_SECRET = require("../config");
const { authMiddleware } = require("../middleware");
const router = express.Router();

const signupSchema = ({
    username: z.string(),
    password: z.string(),
    firstName: z.string(),
    lastName: z.string(),
});

//signup and signin routes
router.post("/signup", async (req, res) => {
    const body = req.body;
    const {success} = signupSchema.safeParse(req.body);

    //if schema is not the safe parse
    if(!success){
        return res.json({
            message: "Email already taken / Incorrect inputs"
        })
    }

    //check the user is present or not, so that user dont take twice signup
    const existingUser = User.findOne({
        username: body.username 
    })

    if(existingUser){
        return res.json({
            message: "User already present"
        })
    }

    //if user not present, then create there entry in DB
    const user = await User.create({
        username: body.username,
        password: body.password,
        firstName: body.firstName,
        lastName: body.lastName 
    }); 

    //Here GET the user id
    const userId = user._id;


    // Create New account --------
    await Account.create({
        userId,
        balance: 1 + Math.random() * 10000
    })
    

    //Create the Token
    const token = jwt.sign({
        userId 
    }, JWT_SECRET);

    //Return the response  
    res.json({
        message: "User created successfully",
        token: token
    })

});



// signin route
const signinSchema = ({
    username: z.string(),
    password: z.string(),
});

router.post("/signin", async (req, res) => {
    const { success } = signinSchema.safeParse(req.body);

    if (!success) {
        return res.status(400).json({
            message: "Invalid inputs"
        });
    }

    const user = await User.findOne({
        username: req.body.username,
        password: req.body.password
    });

    if (!user) {
        return res.status(401).json({
            message: "Invalid username or password"
        });
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET);

    res.json({ token });
})



// update route, here user will update - password, firstname, lastName
const updateBody = z.object({
    password: z.string().optional(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
});


router.put("/", authMiddleware, async (req, res) => {
    const {success} = updateBody.safeParse(req.body);
    if(!success){
        res.status(411).json({
            message: "Error while updating information"
        })
    }

    await User.updateOne(req.body, {
        id: req.userId
    })

    res.json({
        message: "Updated successfully"
    })
})


// search route, user search by there firstName, lastname
router.get("/bulk", async (req, res) => {
    const filter = req.query.filter || "";

    const users = await User.find({
        $or: [{
            firstName: {
                "$regex": filter 
            }
        }, {
            lastName: {
                "$regex": filter 
            }
        }]
    })

    res.json({
        user: users.map(user => ({
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            _id: user._id
        }))
    })
})

module.exports = router;

