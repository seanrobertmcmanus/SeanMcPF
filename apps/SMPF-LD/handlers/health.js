import { checkDatabaseConnection } from '../lib/db.js';

/**
 * Health check Lambda handler
 * @param {Object} event - Lambda event object
 * @returns {Object} Lambda response object
 */
export async function healthCheckHandler(event) {
  console.log('Health check handler invoked');

  try {
    const dbHealthy = await checkDatabaseConnection();
    
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        status: 'healthy',
        service: 'SMPF-LD',
        database: dbHealthy ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString()
      })
    };
  } catch (error) {
    console.error('Error in health check:', error);
    
    return {
      statusCode: 503,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        status: 'unhealthy',
        error: error.message
      })
    };
  }
}

