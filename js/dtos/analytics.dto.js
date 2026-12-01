const valueOf = (row, ...keys) => {
  for (const key of keys) if (row?.[key] !== undefined && row?.[key] !== null) return row[key];
  return undefined;
};

export class AnalyticsDto {
  constructor(summary = {}, trend = {}) {
    this.summary = summary?.data ?? summary?.summary ?? summary ?? {};
    this.trend = trend?.data ?? trend?.trend ?? trend ?? {};
  }

  get metrics() {
    const source = this.summary;
    return [
      ['Incidentes', ['totalIncidents', 'total_incidents', 'total', 'incidentCount']],
      ['Abiertos', ['openIncidents', 'open_incidents', 'open', 'pendingIncidents']],
      ['Resueltos', ['resolvedIncidents', 'resolved_incidents', 'resolved', 'closedIncidents']],
      ['Tiempo medio de resolución', ['averageResolutionTime', 'average_resolution_time', 'avgResolutionTime', 'avg_resolution_time']]
    ].map(([label, keys]) => ({ label, value: valueOf(source, ...keys) }));
  }

  get series() {
    const summary = this.summary;
    const trend = this.trend;
    return {
      trend: this.#rows(trend, ['trend', 'items', 'results', 'byDate', 'by_date']),
      categories: this.#rows(summary, ['byCategory', 'by_category', 'categories', 'categoryStats']),
      priorities: this.#rows(summary, ['byPriority', 'by_priority', 'priorities', 'priorityStats']),
      statuses: this.#rows(summary, ['byStatus', 'by_status', 'statuses', 'statusStats'])
    };
  }

  #rows(source, keys) {
    if (Array.isArray(source)) return source;
    for (const key of keys) {
      if (Array.isArray(source?.[key])) return source[key];
      if (Array.isArray(source?.data?.[key])) return source.data[key];
    }
    return [];
  }
}
