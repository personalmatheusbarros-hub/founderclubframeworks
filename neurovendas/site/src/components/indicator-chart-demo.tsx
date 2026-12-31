"use client"

import { IndicatorChart, type IndicatorChartProps } from "./ui/indicator-chart"

/**
 * O gráfico escuro no centro de uma página quase preta, com 672 px de largura (ou a da tela, se ela for mais estreita)
 * e 24 px de folga em volta. A ORB (Órbita) é uma cripto fictícia, com preços de exemplo. As props passam para o
 * gráfico: <IndicatorChartDemo defaultRange="1A" />, por exemplo.
 */
export default function IndicatorChartDemo(props: IndicatorChartProps) {
  return (
    <div className="ic-demo">
      <style dangerouslySetInnerHTML={{ __html: DEMO_CSS }} />
      <div className="ic-demo__frame">
        <IndicatorChart theme="dark" {...props} />
      </div>
    </div>
  )
}

const DEMO_CSS = `
.ic-demo {
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 100%;
  min-height: 100svh;
  background: #0a0a0a;
}
.ic-demo__frame { box-sizing: border-box; width: 100%; max-width: 672px; padding: 24px; }
`
