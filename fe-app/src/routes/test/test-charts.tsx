import { createFileRoute } from '@tanstack/react-router'
import { ChartExample } from '#/components/example-chart'
import { PeriodChart } from '#/components/period-chart'
import { PeriodChartHourly } from '#/components/period-chart-hourly'

export const Route = createFileRoute('/test/test-charts')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <>
      <div>Hello "/test/test-charts"!</div>
      <div className='max-w-4/12'>
        <ChartExample />
      </div>

      <div className='max-w-4/12'>
        <PeriodChart chartData={[
          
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
        
        ]}/>
      </div>
      <div className='max-w-4/12'>
        <PeriodChartHourly chartData={[]} />
      </div>
    </>
  )
}
