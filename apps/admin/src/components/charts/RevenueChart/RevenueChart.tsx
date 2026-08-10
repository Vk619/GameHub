import "./RevenueChart.css";

import {
  IndianRupee,
  TrendingUp,
} from "lucide-react";

export interface RevenueChartItem {
  dateKey: string;
  label: string;
  gamingRevenue: number;
  walkInRevenue: number;
  totalRevenue: number;
}

interface RevenueChartProps {
  data: RevenueChartItem[];
}

function formatCompactCurrency(
  amount: number,
): string {
  return new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      notation: "compact",
      maximumFractionDigits: 1,
    },
  ).format(amount);
}

function formatFullCurrency(
  amount: number,
): string {
  return new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    },
  ).format(amount);
}

function RevenueChart({
  data,
}: RevenueChartProps) {
  const maximumRevenue = Math.max(
    ...data.map(
      (item) => item.totalRevenue,
    ),
    1,
  );

  const totalGamingRevenue =
    data.reduce(
      (total, item) =>
        total +
        item.gamingRevenue,
      0,
    );

  const totalWalkInRevenue =
    data.reduce(
      (total, item) =>
        total +
        item.walkInRevenue,
      0,
    );

  const totalRevenue =
    totalGamingRevenue +
    totalWalkInRevenue;

  const hasRevenue =
    totalRevenue > 0;

  return (
    <div className="revenue-chart">
      <div className="revenue-chart-summary">
        <div className="revenue-chart-total">
          <span>
            Seven-day revenue
          </span>

          <strong>
            {formatFullCurrency(
              totalRevenue,
            )}
          </strong>
        </div>

        <div className="revenue-chart-breakdown">
          <div className="revenue-chart-breakdown-item">
            <span className="revenue-chart-legend-dot gaming" />

            <div>
              <small>
                Gaming
              </small>

              <strong>
                {formatFullCurrency(
                  totalGamingRevenue,
                )}
              </strong>
            </div>
          </div>

          <div className="revenue-chart-breakdown-item">
            <span className="revenue-chart-legend-dot walk-in" />

            <div>
              <small>
                Walk-in sales
              </small>

              <strong>
                {formatFullCurrency(
                  totalWalkInRevenue,
                )}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {!hasRevenue ? (
        <div className="revenue-chart-empty">
          <TrendingUp size={28} />

          <strong>
            No revenue recorded
          </strong>

          <span>
            Gaming sessions and paid
            walk-in sales will appear
            here.
          </span>
        </div>
      ) : (
        <div className="revenue-chart-visual">
          <div className="revenue-chart-y-axis">
            <span>
              {formatCompactCurrency(
                maximumRevenue,
              )}
            </span>

            <span>
              {formatCompactCurrency(
                maximumRevenue * 0.75,
              )}
            </span>

            <span>
              {formatCompactCurrency(
                maximumRevenue * 0.5,
              )}
            </span>

            <span>
              {formatCompactCurrency(
                maximumRevenue * 0.25,
              )}
            </span>

            <span>
              ₹0
            </span>
          </div>

          <div className="revenue-chart-area">
            <div className="revenue-chart-grid-lines">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>

            <div className="revenue-chart-bars">
              {data.map((item) => {
                const gamingHeight =
                  (
                    item.gamingRevenue /
                    maximumRevenue
                  ) * 100;

                const walkInHeight =
                  (
                    item.walkInRevenue /
                    maximumRevenue
                  ) * 100;

                return (
                  <div
                    className="revenue-chart-day"
                    key={item.dateKey}
                  >
                    <div className="revenue-chart-column">
                      <div
                        className="revenue-chart-bar gaming"
                        style={{
                          height:
                            `${gamingHeight}%`,
                        }}
                        title={`Gaming: ${formatFullCurrency(
                          item.gamingRevenue,
                        )}`}
                      />

                      <div
                        className="revenue-chart-bar walk-in"
                        style={{
                          height:
                            `${walkInHeight}%`,
                        }}
                        title={`Walk-in sales: ${formatFullCurrency(
                          item.walkInRevenue,
                        )}`}
                      />

                      <div className="revenue-chart-tooltip">
                        <span>
                          {item.label}
                        </span>

                        <div>
                          <small>
                            Gaming
                          </small>

                          <strong>
                            {formatFullCurrency(
                              item.gamingRevenue,
                            )}
                          </strong>
                        </div>

                        <div>
                          <small>
                            Walk-in
                          </small>

                          <strong>
                            {formatFullCurrency(
                              item.walkInRevenue,
                            )}
                          </strong>
                        </div>

                        <div className="revenue-chart-tooltip-total">
                          <small>
                            Total
                          </small>

                          <strong>
                            {formatFullCurrency(
                              item.totalRevenue,
                            )}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <span className="revenue-chart-day-label">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="revenue-chart-footer">
        <IndianRupee size={15} />

        Revenue includes gaming
        sessions and paid walk-in sales.
      </div>
    </div>
  );
}

export default RevenueChart;