"use client"

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"
import { type ChartConfig, ChartContainer } from "@/components/ui/chart"
import { ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
// import { ChartLegend, ChartLegendContent } from "@/components/ui/chart"

const chartDataTest: PeriodChartData = [
        {
            "date": "2026-05-01",
            "qty": 0
        },
        {
            "date": "2026-05-02",
            "qty": 0
        },
        {
            "date": "2026-05-03",
            "qty": 0
        },
        {
            "date": "2026-05-04",
            "qty": 0
        },
        {
            "date": "2026-05-05",
            "qty": 1
        },
        {
            "date": "2026-05-06",
            "qty": 5
        },
        {
            "date": "2026-05-07",
            "qty": 1
        }
    ]
const chartConfig = {
  qty: {
    label: "Qty",
    color: "#60a5fa",
  },
} satisfies ChartConfig


type PeriodChartData = {
  date: string
  qty: number
}[]

export function PeriodChart({ chartData }: { chartData: PeriodChartData }) {
  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
      <BarChart accessibilityLayer data={chartData}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="date"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          tickFormatter={(value) => value.slice(0, 3)}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        {/* <ChartLegend content={<ChartLegendContent />} /> */}
        <Bar dataKey="qty" fill="var(--color-qty)" radius={4} />
        {/* <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} /> */}
      </BarChart>
    </ChartContainer>
  )
}