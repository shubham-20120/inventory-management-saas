/**
 * Database Configuration
 * 
 * To enable direct database access:
 * 1. Set DB_ENABLED to true
 * 2. Add your database credentials below
 * 3. Restart the application
 * 
 * When DB_ENABLED is false or credentials are missing,
 * the application will use mock data mode.
 */

export const dbConfig = {
  DB_ENABLED: false,
  DB_URL: '',
  DB_USERNAME: '',
  DB_PASSWORD: '',
};

/**
 * Developer Guide: Enabling Database Mode
 * 
 * Steps:
 * 1. Add database URL and credentials in this configuration file
 *    Example:
 *    DB_URL: 'postgresql://localhost:5432/inventory_db'
 *    DB_USERNAME: 'admin'
 *    DB_PASSWORD: 'your_secure_password'
 * 
 * 2. Set DB_ENABLED to true
 * 
 * 3. Restart the application
 * 
 * 4. The system will now read and write inventory data directly from the database
 * 
 * Note: Ensure your database schema matches the application's data model.
 */
