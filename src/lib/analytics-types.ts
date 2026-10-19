export interface PageViewRecord {
  id: number;
  path: string;
  ipHash: string | null;
  country: string | null;
  countryName: string | null;
  city: string | null;
  browser: string | null;
  os: string | null;
  device: string | null;
  referrer: string | null;
  userAgent: string | null;
  createdAt: Date;
}

export interface AnalyticsTimeframeData {
  timeframe: "24h" | "7d" | "30d" | "all";
  kpis: {
    totalViews: number;
    uniqueVisitors: number;
    viewsTrendPct: number;
    uniqueTrendPct: number;
    avgSessionTime: string;
    bounceRatePct: number;
    activeNow: number;
  };
  timeSeries: {
    date: string;
    label: string;
    pageviews: number;
    uniqueVisitors: number;
  }[];
  topCountries: {
    code: string;
    name: string;
    flag: string;
    count: number;
    percentage: number;
  }[];
  devices: {
    name: "Desktop" | "Mobile" | "Tablet";
    count: number;
    percentage: number;
  }[];
  browsers: {
    name: string;
    count: number;
    percentage: number;
  }[];
  operatingSystems: {
    name: string;
    count: number;
    percentage: number;
  }[];
  topPages: {
    path: string;
    label: string;
    count: number;
    percentage: number;
  }[];
  topReferrers: {
    name: string;
    count: number;
    percentage: number;
  }[];
  recentActivity: {
    id: number;
    path: string;
    country: string;
    countryName: string;
    flag: string;
    city?: string | null;
    browser: string;
    os: string;
    device: string;
    referrer: string;
    ipHash: string;
    timeAgo: string;
    createdAt: string;
  }[];
}
