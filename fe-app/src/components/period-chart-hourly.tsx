"use client"

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"
import { type ChartConfig, ChartContainer } from "@/components/ui/chart"
import { ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
// import { ChartLegend, ChartLegendContent } from "@/components/ui/chart"

const chartDataTest: PeriodChartData = [
                {
                    "time": "00:00",
                    "qty": 0
                },
                {
                    "time": "01:00",
                    "qty": 0
                },
                {
                    "time": "02:00",
                    "qty": 0
                },
                {
                    "time": "03:00",
                    "qty": 0
                },
                {
                    "time": "04:00",
                    "qty": 0
                },
                {
                    "time": "05:00",
                    "qty": 0
                },
                {
                    "time": "06:00",
                    "qty": 0
                },
                {
                    "time": "07:00",
                    "qty": 0
                },
                {
                    "time": "08:00",
                    "qty": 0
                },
                {
                    "time": "09:00",
                    "qty": 4
                },
                {
                    "time": "10:00",
                    "qty": 0
                },
                {
                    "time": "11:00",
                    "qty": 0
                },
                {
                    "time": "12:00",
                    "qty": 0
                },
                {
                    "time": "13:00",
                    "qty": 0
                },
                {
                    "time": "14:00",
                    "qty": 0
                },
                {
                    "time": "15:00",
                    "qty": 0
                },
                {
                    "time": "16:00",
                    "qty": 0
                },
                {
                    "time": "17:00",
                    "qty": 0
                },
                {
                    "time": "18:00",
                    "qty": 0
                },
                {
                    "time": "19:00",
                    "qty": 0
                },
                {
                    "time": "20:00",
                    "qty": 0
                },
                {
                    "time": "21:00",
                    "qty": 0
                },
                {
                    "time": "22:00",
                    "qty": 0
                },
                {
                    "time": "23:00",
                    "qty": 0
                }
            ]
const chartConfig = {
  qty: {
    label: "Qty",
    color: "#60a5fa",
  },
} satisfies ChartConfig


type PeriodChartData = {
  time: string
  qty: number
}[]

export function PeriodChartHourly({ chartData }: { chartData: PeriodChartData }) {
  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
      <BarChart accessibilityLayer data={chartData}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="time"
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