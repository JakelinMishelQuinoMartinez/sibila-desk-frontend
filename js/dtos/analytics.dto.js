export class AnalyticsDto {
  constructor(summaryResponse = {}, trendResponse = {}) {
    this.summary = summaryResponse?.data ?? summaryResponse?.summary ?? summaryResponse ?? {};
    this.trend = trendResponse?.data ?? trendResponse?.trend ?? trendResponse ?? {};
    this.kpis = this.summary?.kpis ?? this.summary;
  }

  get metrics() {
    const period = this.kpis.periodTotal ?? {};
    const resolution = this.kpis.resolutionRate ?? {};
    const average = this.kpis.avgResolutionTime ?? {};
    const topCategory = this.kpis.topCategory;
    return [
      { label: 'Incidentes', value: period.totalIncidents },
      { label: 'Abiertos', value: period.openIncidents },
      { label: 'Resueltos', value: period.resolvedIncidents },
      { label: 'Tasa de resolución', value: resolution.resolutionRate, suffix: '%' },
      { label: 'Tiempo medio de resolución', value: average.overallAvgHours, suffix: ' h' },
      { label: 'Categoría más recurrente', value: topCategory?.categoryName ?? '—' }
    ];
  }

  get series() {
    return {
      trend: this.trend.series ?? this.kpis.temporalTrend?.series ?? [],
      categories: this.kpis.categoryStats ?? [],
      priorities: this.kpis.priorityStats ?? [],
      resolutionByCategory: this.kpis.avgResolutionTime?.byCategory ?? []
    };
  }
}
