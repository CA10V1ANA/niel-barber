import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
const money = (value: unknown) =>
  Number(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export default function RevenueChart({
  points,
}: {
  points: [string, number, number][];
}) {
  return (
    <div style={{ height: 240, minWidth: 0 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={points.map(([period, expected, received]) => ({
            period,
            expected,
            received,
          }))}
        >
          <CartesianGrid vertical={false} stroke="#e6dfd4" />
          <XAxis dataKey="period" fontSize={12} />
          <Tooltip formatter={(value) => money(value)} />
          <Bar
            dataKey="expected"
            name="Previsto"
            fill="#ddbd80"
            radius={[4, 4, 0, 0]}
            isAnimationActive={false}
          />
          <Bar
            dataKey="received"
            name="Recebido"
            fill="#267158"
            radius={[4, 4, 0, 0]}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
