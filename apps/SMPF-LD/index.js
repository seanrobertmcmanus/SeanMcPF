import express from 'express';
import dotenv from 'dotenv';
import { exampleHandler } from './handlers/example.js';
import { healthCheckHandler } from './handlers/health.js';

dotenv.config({ path: '.env.develop' });

const app = express();
const PORT = process.env.PORT || 9000;

app.use(express.json());

// Simulate Lambda invocation with Express endpoints
app.post('/invoke/:functionName', async (req, res) => {
  const { functionName } = req.params;
  const event = req.body;

  console.log(`Invoking Lambda function: ${functionName}`);

  try {
    let result;
    
    switch (functionName) {
      case 'example':
        result = await exampleHandler(event);
        break;
      case 'health':
        result = await healthCheckHandler(event);
        break;
      default:
        return res.status(404).json({
          statusCode: 404,
          body: JSON.stringify({ error: `Function ${functionName} not found` })
        });
    }

    res.json(result);
  } catch (error) {
    console.error('Lambda execution error:', error);
    res.status(500).json({
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    });
  }
});

// Direct endpoint access for easier local testing
app.get('/health', async (req, res) => {
  try {
    const result = await healthCheckHandler({});
    res.json(JSON.parse(result.body));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/example', async (req, res) => {
  try {
    const result = await exampleHandler(req.body);
    res.json(JSON.parse(result.body));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Lambda simulator running on http://localhost:${PORT}`);
  console.log('Available functions:');
  console.log('  - POST /invoke/example');
  console.log('  - POST /invoke/health');
  console.log('  - GET /health');
  console.log('  - POST /example');
});

