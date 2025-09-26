# Civic Issue Reporting and Resolution System

A comprehensive, AI-powered platform for citizens to report civic issues and for authorities to manage and resolve them efficiently.

## 🌟 Features

### For Citizens
- **Camera-Only Reporting**: Direct camera capture with no gallery uploads to ensure authenticity
- **Automatic Location Detection**: GPS coordinates automatically captured with each report
- **Multilingual Support**: Support for 22 Indian languages with real-time translation
- **Voice-to-Text Reporting**: Speak your issue description and get automatic transcription
- **Anonymous Reporting**: Option to report sensitive issues anonymously
- **Real-time Tracking**: Track the status of your reports from submission to resolution
- **Issue Categories**: Pre-defined categories for different types of civic issues

### For Authorities
- **Admin Dashboard**: Comprehensive dashboard for managing all reported issues
- **Priority-Based Sorting**: Issues automatically prioritized based on severity and category
- **Real-time Updates**: Live updates on issue status and assignments
- **Department-wise Assignment**: Automatic routing to relevant departments
- **Analytics & Reporting**: Insights into reporting trends and resolution times
- **AI-Powered Verification**: Automated image verification to ensure report authenticity
- **Deduplication System**: Automatic detection and merging of duplicate reports

## 🚀 Technology Stack

### Frontend
- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui with Radix UI primitives
- **Icons**: Lucide React
- **State Management**: Zustand & TanStack Query
- **Internationalization**: next-intl

### Backend
- **API**: Next.js API Routes
- **Database**: SQLite with Prisma ORM
- **Real-time**: Socket.IO for live updates
- **File Upload**: Native file handling with image validation
- **Authentication**: NextAuth.js (ready to implement)

### AI/ML Features
- **Image Verification**: z-ai-web-dev-sdk for computer vision
- **Voice Transcription**: z-ai-web-dev-sdk for speech-to-text
- **Text Analysis**: NLP for understanding issue descriptions
- **Priority Calculation**: AI-based severity scoring

## 📋 Issue Categories

The system supports the following civic issue categories:

1. **Broken Infrastructure** - Bridges, roads, public structures
2. **Unmarked Speed Breakers** - Missing road markings
3. **Potholes** - Road damage and holes
4. **Open Manholes** - Uncovered utility access
5. **Electricity Issues** - Power outages, broken wires
6. **Sewage/Trash Overflow** - Waste management issues
7. **Stray Animals** - Animal-related problems
8. **Fallen Trees** - Vegetation blocking pathways
9. **Fumigation Required** - Pest control needs
10. **Public Transportation** - Bus, train issues
11. **Public Toilets** - Cleanliness and maintenance
12. **Piled Leaves** - Debris on roads/footpaths
13. **Water Contamination** - Water quality issues
14. **Hawkers Issues** - Street vendor problems
15. **Other Issues** - Any other civic problems

## 🏗️ Project Structure

```
src/
├── app/
│   ├── api/              # API routes
│   │   ├── issues/      # Issue management
│   │   ├── categories/  # Category management
│   │   ├── upload/      # File upload
│   │   ├── verify/      # AI verification
│   │   └── transcribe/  # Voice transcription
│   ├── admin/           # Admin dashboard
│   └── page.tsx         # Citizen reporting interface
├── components/
│   └── ui/              # shadcn/ui components
├── hooks/               # Custom React hooks
├── lib/
│   ├── db.ts           # Database connection
│   ├── socket.ts       # Socket.IO configuration
│   └── utils.ts        # Utility functions
└── prisma/
    ├── schema.prisma   # Database schema
    └── seed.ts         # Database seed data
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd civic-issue-reporter
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up the database**
   ```bash
   npm run db:push
   npm run db:generate
   npm run db:seed
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   - Citizen interface: `http://localhost:3000`
   - Admin dashboard: `http://localhost:3000/admin`

## 📱 Usage

### For Citizens

1. **Open the app** and select your preferred language
2. **Tap "Report New Issue"** to start reporting
3. **Start Camera** and capture a photo of the issue
4. **Select Category** that best describes the issue
5. **Get Location** - tap to capture your current GPS coordinates
6. **Add Description** - type or use voice recording
7. **Choose Anonymous** reporting if preferred
8. **Submit Report** and receive confirmation

### For Authorities

1. **Access Admin Dashboard** at `/admin`
2. **View Statistics** - overview of all issues
3. **Filter Issues** by status, priority, category, or search
4. **Review Issues** - click on any issue for details
5. **Assign Issues** to relevant teams or personnel
6. **Update Status** as issues progress
7. **Mark Resolved** when work is completed

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file in the root directory:

```env
# Database
DATABASE_URL="file:./dev.db"

# NextAuth.js (optional)
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# AI SDK (optional - for production)
ZAI_API_KEY="your-zai-api-key"
```

### Database Schema

The system uses Prisma with SQLite. Key models include:

- **User** - Citizen information
- **IssueCategory** - Predefined issue types
- **CivicIssue** - Main issue reports
- **Comment** - Updates and communications

## 🎯 Key Features Implementation

### Camera-Only Reporting
- Uses `navigator.mediaDevices.getUserMedia()` for direct camera access
- Prevents gallery uploads to ensure photo authenticity
- Automatically captures GPS coordinates with photos

### AI Verification
- Image analysis to verify reported issues match selected categories
- Confidence scoring for verification results
- Automatic severity calculation based on image analysis

### Real-time Updates
- Socket.IO integration for live status updates
- Instant notifications for citizens when issues are updated
- Real-time dashboard updates for authorities

### Multilingual Support
- next-intl for internationalization
- Support for 22 Indian languages
- Dynamic language switching without app restart

### Voice-to-Text
- Web Speech API integration
- Support for multiple languages
- Automatic transcription with confidence scoring

## 🛡️ Security Features

- **No Gallery Uploads**: Prevents fake/spam reports with old images
- **Location Verification**: Ensures reports are from actual locations
- **AI Verification**: Validates images match reported categories
- **Anonymous Option**: Protects reporter identity for sensitive issues
- **Data Validation**: Server-side validation for all inputs

## 📊 Analytics & Reporting

The system provides comprehensive analytics:

- **Issue Volume**: Number of reports over time
- **Resolution Times**: Average time to resolve issues
- **Category Distribution**: Breakdown by issue type
- **Geographic Analysis**: Heat maps of reported issues
- **Department Performance**: Resolution rates by department

## 🚀 Deployment

### Build for Production
```bash
npm run build
npm start
```

### Environment Setup
1. Configure production database
2. Set up environment variables
3. Deploy to your preferred platform (Vercel, AWS, etc.)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Designed for national-level hackathon competition
- Addresses real civic problems in Indian municipalities
- Built with modern, scalable technology stack
- Focuses on user experience and accessibility

## 📞 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation for common issues

---

**Built with ❤️ for better civic engagement and government accountability**