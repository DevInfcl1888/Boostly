import  express , { Request, Response } from "express";
import router from "./router/route";
import connectToDB from "./config/db";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(cors({
  origin: '*',
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use("/api/v1", router);

app.get("/",(req: Request, res:Response)=>{
    res.send("Server started successfully");
});

app.listen(PORT,()=>{
    console.log(`Server is running at ${PORT}`);
});

connectToDB();
