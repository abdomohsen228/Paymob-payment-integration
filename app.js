import 'dotenv/config';
import express from 'express';
import bodyParser from 'body-parser'; // default import
import paymentRoutes from './routes/paymentRoutes.js';

const { json } = bodyParser; 

const app = express();
app.use(json());

app.use('/api', paymentRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
