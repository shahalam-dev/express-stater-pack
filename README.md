# Express TypeScript Starter

A modern, production-ready Express.js starter template built with TypeScript, featuring a clean architecture and essential middleware pre-configured.

## 🚀 Features

- **TypeScript**: Full TypeScript support with strict type checking
- **Express.js**: Fast, unopinionated web framework for Node.js
- **Clean Architecture**: Organized folder structure with separation of concerns
- **Development Tools**: Hot reloading with nodemon and ts-node
- **Code Quality**: ESLint and Prettier for consistent code formatting
- **Security**: Helmet, CORS, and compression middleware included
- **Logging**: Morgan for HTTP request logging
- **Environment Configuration**: dotenv for environment variable management

## 📦 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Development**: Nodemon, ts-node
- **Code Quality**: ESLint, Prettier
- **HTTP Middleware**: CORS, Helmet, Morgan, Compression

## 🛠️ Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd express-ts-starter
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Create environment file**

   ```bash
   cp .env.example .env
   ```

   Update the `.env` file with your configuration:

   ```env
   PORT=5000
   NODE_ENV=development
   ```

## 🚀 Getting Started

### Development Mode

```bash
npm run dev
```

This starts the development server with hot reloading on `http://localhost:5000`

### Production Build

```bash
npm run build
npm start
```

### Available Scripts

| Script             | Description                                 |
| ------------------ | ------------------------------------------- |
| `npm run dev`      | Start development server with hot reloading |
| `npm run build`    | Build the TypeScript code to JavaScript     |
| `npm start`        | Start production server                     |
| `npm run lint`     | Run ESLint to check code quality            |
| `npm run lint:fix` | Auto-fix ESLint issues                      |
| `npm run format`   | Format code with Prettier                   |

## 📁 Project Structure

```
express-ts-starter/
├── src/
│   ├── app.ts              # Express app configuration
│   ├── server.ts           # Server entry point
│   ├── controllers/        # Route controllers
│   │   └── user.controller.ts
│   ├── middlewares/        # Custom middleware
│   │   └── logger.ts
│   ├── routes/             # Route definitions
│   │   ├── index.ts
│   │   └── user.route.ts
│   └── services/           # Business logic
│       └── user.service.ts
├── dist/                   # Compiled JavaScript (after build)
├── .env                    # Environment variables
├── .gitignore             # Git ignore rules
├── eslint.config.js       # ESLint configuration
├── package.json           # Dependencies and scripts
├── tsconfig.json          # TypeScript configuration
└── README.md              # Project documentation
```

## 🛡️ Middleware

The starter comes with essential middleware pre-configured:

- **CORS**: Cross-Origin Resource Sharing support
- **Morgan**: HTTP request logger
- **Express.json()**: Parse JSON request bodies
- **Helmet**: Security headers (when added)
- **Compression**: Gzip compression (when added)

## 📋 API Endpoints

### Base URL

```
http://localhost:5000/api
```

### Users

- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## 🔧 Configuration

### TypeScript Configuration

The project uses a strict TypeScript configuration in `tsconfig.json`:

- Strict type checking enabled
- ES2020 target
- CommonJS modules
- Source maps for debugging

### ESLint Configuration

Code quality rules are defined in `eslint.config.js`:

- TypeScript ESLint parser
- Prettier integration
- Recommended rules for TypeScript

## 🌱 Environment Variables

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database (when added)
# DATABASE_URL=your_database_url

# JWT (when added)
# JWT_SECRET=your_jwt_secret
```

## 🚀 Deployment

### Using PM2 (Recommended)

```bash
npm install -g pm2
npm run build
pm2 start dist/server.js --name "express-ts-starter"
```

### Using Docker

Create a `Dockerfile`:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 5000
CMD ["node", "dist/server.js"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 🙏 Acknowledgments

- Express.js team for the excellent framework
- TypeScript team for type safety
- All the open-source contributors who made the dependencies possible

---

**Happy Coding!** 🎉
