import { Transaction, Item, DailyInventory, InventoryItem } from "./types";

export interface AIAnalysis {
  prediction: string;
  recommendation: string;
  insight: string;
  sentiment: "positive" | "negative" | "neutral";
}

function getAIText(lang: 'ar' | 'en', type: string, params?: any): string {
  const texts: Record<string, Record<string, string>> = {
    ar: {
      prediction_excellent: `اليوم كان ممتازاً! حققت هامش ربح ${params?.margin || 0}%`,
      prediction_good: `أداء جيد اليوم مع هامش ربح ${params?.margin || 0}%`,
      prediction_low: `الهامش منخفض: ${params?.margin || 0}%`,
      prediction_loss: `خسارة اليوم: ${params?.margin || 0}%`,
      recommendation_excellent: "استمر في الأداء الحالي وحافظ على جودة الخدمة",
      recommendation_good: "حاول تقليل التكاليف أو زيادة الأسعار قليلاً",
      recommendation_low: "راجع النفقات وقيم استراتيجيتك التسعيرية",
      recommendation_loss: "تحقق من المصروفات الزائدة وأعد تقييم العمليات",
      insight_top: `أفضل منتج اليوم: ${params?.name || ''} بإيرادات ${params?.revenue || 0} ل.س`,
      trend_up: `الاتجاه صاعد! متوسط اليومي: ${params?.avg || 0} ل.س`,
      trend_down: `الاتجاه هابط. متوسط اليومي: ${params?.avg || 0} ل.س`,
      trend_flat: `الأداء مستقر. متوسط اليومي: ${params?.avg || 0} ل.س`,
      trend_recommend_up: "استثمر في زيادة المخزون والعاملين",
      trend_recommend_down: "راجع استراتيجيتك التسويقية والتسعيرية",
      trend_recommend_flat: "حاول تجربة عروض جديدة لزيادة المبيعات",
      trend_insight: `أعلى يوم: ${params?.max || 0} ل.س، أقل يوم: ${params?.min || 0} ل.س`,
      no_data_prediction: "لا توجد بيانات كافية للتحليل",
      no_data_recommendation: "ابدأ بتسجيل المزيد من الفواتير",
      no_data_insight: "تابع النظام يومياً لتحصل على تحليلات أفضل",
    },
    en: {
      prediction_excellent: `Excellent day! Profit margin ${params?.margin || 0}%`,
      prediction_good: `Good performance today with ${params?.margin || 0}% profit margin`,
      prediction_low: `Low margin: ${params?.margin || 0}%`,
      prediction_loss: `Loss today: ${params?.margin || 0}%`,
      recommendation_excellent: "Keep up the good work and maintain service quality",
      recommendation_good: "Try to reduce costs or slightly increase prices",
      recommendation_low: "Review expenses and evaluate pricing strategy",
      recommendation_loss: "Check excessive expenses and reassess operations",
      insight_top: `Top product today: ${params?.name || ''} with ${params?.revenue || 0} SYP revenue`,
      trend_up: `Upward trend! Daily average: ${params?.avg || 0} SYP`,
      trend_down: `Downward trend. Daily average: ${params?.avg || 0} SYP`,
      trend_flat: `Stable performance. Daily average: ${params?.avg || 0} SYP`,
      trend_recommend_up: "Invest in increasing inventory and staff",
      trend_recommend_down: "Review your marketing and pricing strategy",
      trend_recommend_flat: "Try new offers to boost sales",
      trend_insight: `Highest day: ${params?.max || 0} SYP, Lowest day: ${params?.min || 0} SYP`,
      no_data_prediction: "Insufficient data for analysis",
      no_data_recommendation: "Start recording more transactions",
      no_data_insight: "Use the system daily for better insights",
    },
  };
  return texts[lang]?.[type] || type;
}

export function analyzeInventory(inventory: DailyInventory, lang: 'ar' | 'en' = 'ar'): AIAnalysis {
  const profitMargin =
    inventory.totalRevenue > 0
      ? ((inventory.totalRevenue - inventory.totalExpenses) / inventory.totalRevenue) * 100
      : 0;

  let sentiment: "positive" | "negative" | "neutral" = "neutral";
  let prediction = "";
  let recommendation = "";
  let insight = "";

  if (profitMargin > 30) {
    sentiment = "positive";
    prediction = getAIText(lang, 'prediction_excellent', { margin: profitMargin.toFixed(1) });
    recommendation = getAIText(lang, 'recommendation_excellent');
  } else if (profitMargin > 15) {
    sentiment = "positive";
    prediction = getAIText(lang, 'prediction_good', { margin: profitMargin.toFixed(1) });
    recommendation = getAIText(lang, 'recommendation_good');
  } else if (profitMargin > 0) {
    sentiment = "neutral";
    prediction = getAIText(lang, 'prediction_low', { margin: profitMargin.toFixed(1) });
    recommendation = getAIText(lang, 'recommendation_low');
  } else {
    sentiment = "negative";
    prediction = getAIText(lang, 'prediction_loss', { margin: Math.abs(profitMargin).toFixed(1) });
    recommendation = getAIText(lang, 'recommendation_loss');
  }

  const topItem = inventory.items.reduce((max, item) =>
    item.totalRevenue > max.totalRevenue ? item : max,
  );

  insight = getAIText(lang, 'insight_top', {
    name: topItem.name,
    revenue: topItem.totalRevenue.toFixed(2),
  });

  return { prediction, recommendation, insight, sentiment };
}

export function analyzeTrends(
  transactions: Transaction[],
  days: number = 7,
  lang: 'ar' | 'en' = 'ar',
): AIAnalysis {
  if (transactions.length === 0) {
    return {
      prediction: getAIText(lang, 'no_data_prediction'),
      recommendation: getAIText(lang, 'no_data_recommendation'),
      insight: getAIText(lang, 'no_data_insight'),
      sentiment: "neutral",
    };
  }

  const dailyTotals: { [key: string]: number } = {};
  transactions.forEach((t) => {
    dailyTotals[t.date] =
      (dailyTotals[t.date] || 0) + (t.type === "income" ? t.amount : -t.amount);
  });

  const totals = Object.values(dailyTotals);
  const avgDaily = totals.reduce((a, b) => a + b, 0) / totals.length;
  const trend = totals[totals.length - 1] - totals[0];

  let sentiment: "positive" | "negative" | "neutral" = "neutral";
  let prediction = "";
  let recommendation = "";

  if (trend > 0) {
    sentiment = "positive";
    prediction = getAIText(lang, 'trend_up', { avg: avgDaily.toFixed(2) });
    recommendation = getAIText(lang, 'trend_recommend_up');
  } else if (trend < 0) {
    sentiment = "negative";
    prediction = getAIText(lang, 'trend_down', { avg: avgDaily.toFixed(2) });
    recommendation = getAIText(lang, 'trend_recommend_down');
  } else {
    sentiment = "neutral";
    prediction = getAIText(lang, 'trend_flat', { avg: avgDaily.toFixed(2) });
    recommendation = getAIText(lang, 'trend_recommend_flat');
  }

  return {
    prediction,
    recommendation,
    insight: getAIText(lang, 'trend_insight', {
      max: Math.max(...totals).toFixed(2),
      min: Math.min(...totals).toFixed(2),
    }),
    sentiment,
  };
}

export function suggestRestockItems(
  inventory: DailyInventory,
  items: Item[],
): { item: InventoryItem; urgency: "low" | "medium" | "high" }[] {
  const suggestions: { item: InventoryItem; urgency: "low" | "medium" | "high" }[] = [];

  inventory.items.forEach((invItem) => {
    if (invItem.finalStock === 0) {
      suggestions.push({ item: invItem, urgency: "high" });
    } else if (invItem.finalStock <= 3) {
      suggestions.push({ item: invItem, urgency: "medium" });
    } else if (invItem.finalStock <= 5) {
      suggestions.push({ item: invItem, urgency: "low" });
    }
  });

  return suggestions.sort((a, b) => {
    const urgencyMap = { high: 3, medium: 2, low: 1 };
    return urgencyMap[b.urgency] - urgencyMap[a.urgency];
  });
}

export function generateDailyReport(inventory: DailyInventory, lang: 'ar' | 'en' = 'ar'): string {
  const profitMargin =
    inventory.totalRevenue > 0
      ? ((inventory.totalRevenue - inventory.totalExpenses) / inventory.totalRevenue) * 100
      : 0;

  const topItem = inventory.items.reduce((max, item) =>
    item.totalRevenue > max.totalRevenue ? item : max,
  );

  const lowStockItems = inventory.items.filter((item) => item.finalStock <= 3);

  if (lang === 'en') {
    let report = `═══════════════════════════════════════\n`;
    report += `DAILY REPORT: ${inventory.date}\n`;
    report += `═══════════════════════════════════════\n\n`;
    report += `📊 FINANCIAL SUMMARY:\n`;
    report += `   Revenue: ${inventory.totalRevenue.toFixed(2)} SYP\n`;
    report += `   Expenses: ${inventory.totalExpenses.toFixed(2)} SYP\n`;
    report += `   Net Profit: ${inventory.netProfit.toFixed(2)} SYP\n`;
    report += `   Profit Margin: ${profitMargin.toFixed(1)}%\n\n`;
    report += `🏆 TOP PRODUCT:\n`;
    report += `   ${topItem.name} (${topItem.sold} units - ${topItem.totalRevenue.toFixed(2)} SYP)\n\n`;

    if (lowStockItems.length > 0) {
      report += `⚠️ LOW STOCK ITEMS:\n`;
      lowStockItems.forEach((item) => {
        report += `   ${item.name}: ${item.finalStock} units\n`;
      });
      report += `\n`;
    }

    report += `═══════════════════════════════════════\n`;
    return report;
  }

  let report = `═══════════════════════════════════════\n`;
  report += `تقرير اليوم: ${inventory.date}\n`;
  report += `═══════════════════════════════════════\n\n`;
  report += `📊 الملخص المالي:\n`;
  report += `   الإيرادات: ${inventory.totalRevenue.toFixed(2)} ل.س\n`;
  report += `   المصروفات: ${inventory.totalExpenses.toFixed(2)} ل.س\n`;
  report += `   الربح الصافي: ${inventory.netProfit.toFixed(2)} ل.س\n`;
  report += `   هامش الربح: ${profitMargin.toFixed(1)}%\n\n`;
  report += `🏆 أفضل منتج:\n`;
  report += `   ${topItem.name} (${topItem.sold} وحدة - ${topItem.totalRevenue.toFixed(2)} ل.س)\n\n`;

  if (lowStockItems.length > 0) {
    report += `⚠️ منتجات منخفضة المخزون:\n`;
    lowStockItems.forEach((item) => {
      report += `   ${item.name}: ${item.finalStock} وحدات\n`;
    });
    report += `\n`;
  }

  report += `═══════════════════════════════════════\n`;

  return report;
}
