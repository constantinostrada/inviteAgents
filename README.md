# inviteTest

A modern HTML, CSS, and JavaScript project for invitation testing functionality.

## 🚀 Features

- Clean, semantic HTML5 structure
- Modern CSS with CSS Grid and Flexbox
- Vanilla JavaScript with ES6+ features
- Responsive design
- Production-ready build system
- ESLint and Prettier for code quality
- Live development server

## 📁 Project Structure

```
inviteTest/
├── src/
│   ├── css/
│   │   ├── style.css
│   │   └── components/
│   ├── js/
│   │   ├── main.js
│   │   ├── modules/
│   │   └── utils/
│   ├── assets/
│   │   └── images/
│   └── index.html
├── dist/                 # Build output (generated)
├── tests/
├── package.json
├── .eslintrc.js
├── .prettierrc
└── README.md
```

## 🛠️ Setup & Installation

1. **Clone the repository** (if not already cloned):
   ```bash
   git clone <repository-url>
   cd inviteTest
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:3000`

## 📝 Available Scripts

- `npm run dev` - Start development server with live reload
- `npm run build` - Build production-ready files
- `npm run lint` - Run ESLint to check code quality
- `npm run lint:fix` - Fix ESLint issues automatically
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check if code is properly formatted
- `npm run test` - Run Jest tests
- `npm run clean` - Clean build directory

## 🏗️ Building for Production

To create a production build:

```bash
npm run build
```

This will create optimized files in the `dist/` directory:
- Minified CSS
- Minified JavaScript
- Optimized assets

## 🧪 Testing

Run tests with:

```bash
npm run test
```

## 📦 Technologies Used

- **HTML5** - Semantic markup
- **CSS3** - Modern styling with Grid/Flexbox
- **JavaScript (ES6+)** - Modern JavaScript features
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Jest** - Testing framework
- **PostCSS** - CSS processing
- **Live Server** - Development server

## 🔧 Configuration

### ESLint
ESLint configuration is in `.eslintrc.js` with recommended rules for modern JavaScript.

### Prettier
Prettier configuration is in `.prettierrc` for consistent code formatting.

### PostCSS
PostCSS is configured to use Autoprefixer and CSSnano for CSS optimization.

## 📱 Browser Support

This project supports all modern browsers:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.