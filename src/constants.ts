import { PortfolioData } from './types';

export const INITIAL_DATA: PortfolioData = {
  profile: {
    name: "Marzia Khanum",
    title: "Account Executive & Integrated Marketing professional",
    bio: "Account Executive and integrated marketing professional with 4+ years of progressive advertising agency experience managing blue-chip FMCG and consumer brand accounts. Specialized in campaign execution, brand consistency management, and post-campaign reporting for global brands like Nestlé and Reckitt.",
    avatar: "https://picsum.photos/seed/marzia/400/400",
    location: "Dhaka, Bangladesh",
    email: "marziakhan17@gmail.com"
  },
  workExperiences: [
    {
      id: "1",
      company: "Mediacom Limited (Square Group)",
      role: "Account Executive — Client Relations & Brand Campaigns",
      period: "Aug 2024 — Present",
      description: "Serving as key day-to-day contact for Square Food & Beverage portfolio. Coordinating across creative, media, and digital teams. Delivered ~25% improvement in execution efficiency."
    },
    {
      id: "2",
      company: "Asiatic Marketing Communications Limited",
      role: "Executive — Integrated Brand & Digital Campaigns",
      period: "Dec 2022 — Jul 2024",
      description: "Managed day-to-day brand servicing for 7+ FMCG accounts including Nestlé (MILO, MAGGI, NIDO) and Reckitt (Mortein, Lizol). Coordinated 15+ large-scale integrated campaigns."
    },
    {
      id: "3",
      company: "Roebuck Communications",
      role: "Trainee Executive — Brand & Account Management",
      period: "Feb 2022 — Dec 2022",
      description: "Supported client account management for Foodpanda, Amishee Fine Jewellery, and Klubhaus. Assisted in developing campaign proposals and creative briefs."
    }
  ],
  education: [
    {
      id: "1",
      school: "United International University",
      degree: "Bachelor of Business Administration (BBA) — Marketing",
      period: "2017 — 2022"
    }
  ],
  skills: [
    { id: "1", name: "Client Servicing", category: "Core" },
    { id: "2", name: "Integrated Campaign Execution", category: "Core" },
    { id: "3", name: "Meta Ads Manager", category: "Tools" },
    { id: "4", name: "Google Ads", category: "Tools" },
    { id: "5", name: "GA4", category: "Tools" },
    { id: "6", name: "LinkedIn Campaign Manager", category: "Tools" },
    { id: "7", name: "Market Research", category: "Competencies" },
    { id: "8", name: "Post-Campaign Reporting", category: "Competencies" }
  ],
  projects: [
    {
      id: "1",
      title: "COMMWARD Bronze 2024",
      description: "Award-winning integrated campaign for Reckitt (Mortein) recognized for creative effectiveness.",
      image: "https://picsum.photos/seed/award/800/600",
      link: "#",
      tags: ["Reckitt", "Award"]
    },
    {
      id: "2",
      title: "Nestlé Influencer Campaigns",
      description: "Multi-brand influencer campaigns for MILO, MAGGI & NIDO aligned with global standards.",
      image: "https://picsum.photos/seed/nestle/800/600",
      link: "#",
      tags: ["Nestlé", "Influencer"]
    }
  ],
  blogPosts: [
    {
      id: "1",
      title: "FMCG Marketing in South Asia",
      excerpt: "Key insights from managing blue-chip consumer brands in a fast-paced market.",
      content: "Deep dive into the strategies that drive brand loyalty in Bangladesh...",
      date: "Oct 2023",
      category: "Strategy",
      image: "https://picsum.photos/seed/blog1/800/400"
    }
  ],
  socialLinks: [
    { id: "1", platform: "LinkedIn", url: "https://linkedin.com/in/marzia-khanum", icon: "Linkedin" },
    { id: "2", platform: "Twitter", url: "#", icon: "Twitter" },
    { id: "3", platform: "GitHub", url: "#", icon: "Github" }
  ],
  achievements: [
    { id: "1", title: "Bronze Award, COMMWARD 2024", description: "Nationally recognized for integrated campaign creative excellence." },
    { id: "2", title: "Champion, MCCI Frontrunner 2017", description: "National recognition for strategic thinking and business communication." },
    { id: "3", title: "BNCC Scholar Award", description: "Recognized for leadership and performance under pressure." }
  ]
};
