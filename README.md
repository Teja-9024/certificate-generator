# Certificate Generator

A simple web application that allows you to generate and download custom certificates by adding names, dates, and course information to a certificate template.

## Features

- Add custom names, course/program names, and completion dates
- Real-time preview of the certificate
- Download the generated certificate as a PNG image
- Clean, responsive interface

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. Enter the recipient's full name
2. Enter the course or program name
3. Select the completion date
4. Preview the certificate in real-time
5. Click "Download Certificate" to save as PNG

## Technologies Used

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- html2canvas (for image generation)

## Project Structure

```
├── public/
│   └── certificate.png    # Certificate template image
├── src/
│   └── app/
│       ├── layout.tsx     # Root layout
│       ├── page.tsx       # Main certificate generator
│       └── globals.css    # Global styles
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── next.config.js
```

## Customization

To use your own certificate template:
1. Replace `public/certificate.png` with your template image
2. Adjust the text positioning in `src/app/page.tsx` if needed
3. Modify the styling to match your template design
"# certificate-generator" 
