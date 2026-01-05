# Deployment Guide

## Local Development

### Prerequisites
- Node.js v14 or higher
- MongoDB 4.4 or higher
- npm or yarn

### Setup Steps
1. **Clone Repository**
   ```bash
   git clone <repository-url>
   cd banking-app
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create `.env` file:
   ```
   MONGO_URI=mongodb://localhost:27017/DTLAB1
   NODE_ENV=development
   PORT=3000
   ```

4. **Start MongoDB**
   ```bash
   # macOS with Homebrew
   brew services start mongodb-community@8.0

   # Linux
   sudo systemctl start mongod

   # Windows
   net start MongoDB
   ```

5. **Start Application**
   ```bash
   npm start
   ```

6. **Access Application**
   Open `http://localhost:3000` in browser

## Production Deployment

### Server Requirements
- Ubuntu 18.04+ or CentOS 7+
- 2GB RAM minimum
- Node.js v14+
- MongoDB 4.4+

### Deployment Steps

1. **Server Setup**
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade

   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_14.x | sudo -E bash -
   sudo apt-get install -y nodejs

   # Install MongoDB
   sudo apt-get install gnupg
   wget -qO - https://www.mongodb.org/static/pgp/server-4.4.asc | sudo apt-key add -
   echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/4.4 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-4.4.list
   sudo apt-get update
   sudo apt-get install -y mongodb-org
   sudo systemctl start mongod
   ```

2. **Application Deployment**
   ```bash
   # Clone repository
   git clone <repository-url>
   cd banking-app

   # Install dependencies
   npm install --production

   # Create .env file
   nano .env
   ```

   Add to .env:
   ```
   MONGO_URI=mongodb://localhost:27017/banking_prod
   NODE_ENV=production
   PORT=3000
   ```

3. **Process Management with PM2**
   ```bash
   # Install PM2
   sudo npm install -g pm2

   # Start application
   pm2 start backend/server.js --name "banking-app"

   # Save PM2 configuration
   pm2 save
   pm2 startup
   ```

4. **Nginx Reverse Proxy (Optional)**
   ```bash
   sudo apt install nginx
   sudo nano /etc/nginx/sites-available/banking-app
   ```

   Add configuration:
   ```
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

   ```bash
   sudo ln -s /etc/nginx/sites-available/banking-app /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| MONGO_URI | MongoDB connection string | mongodb://localhost:27017/rural_bank |
| NODE_ENV | Environment mode | development |
| PORT | Server port | 3000 |

## Monitoring

- Check application logs: `pm2 logs banking-app`
- Monitor MongoDB: `mongosh` then `db.serverStatus()`
- Check system resources: `htop` or `top`

## Backup Strategy

### Database Backup
```bash
# Create backup
mongodump --db DTLAB1 --out /path/to/backup

# Restore backup
mongorestore --db DTLAB1 /path/to/backup/DTLAB1
```

### File Backup
- Backup entire application directory
- Backup MongoDB data directory: `/var/lib/mongodb/`

## Troubleshooting

### Common Issues
1. **Port already in use**: Change PORT in .env or kill process using port
2. **MongoDB connection failed**: Check MongoDB service status
3. **Permission denied**: Ensure proper file permissions
4. **Memory issues**: Increase server RAM or optimize MongoDB

### Logs Location
- Application logs: `~/.pm2/logs/`
- MongoDB logs: `/var/log/mongodb/mongod.log`
- Nginx logs: `/var/log/nginx/`
