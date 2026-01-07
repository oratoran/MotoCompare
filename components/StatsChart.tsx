
import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Cell,
} from 'recharts';
import { MotorcycleSpecs } from '../types';

interface StatsChartProps {
  bikes: MotorcycleSpecs[];
}

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b'];

export const StatsChart: React.FC<StatsChartProps> = ({ bikes }) => {
  if (bikes.length === 0) return null;

  // Radar data preparation
  const radarData = [
    { subject: 'Power (HP)', fullMark: 250 },
    { subject: 'Torque (Nm)', fullMark: 180 },
    { subject: 'Fuel Cap (L)', fullMark: 30 },
    { subject: 'Weight (kg/2)', fullMark: 150 },
    { subject: 'CC / 10', fullMark: 180 },
  ].map((item) => {
    const row: any = { ...item };
    bikes.forEach((bike, idx) => {
      let val = 0;
      switch (item.subject) {
        case 'Power (HP)': val = bike.power_hp; break;
        case 'Torque (Nm)': val = bike.torque_nm; break;
        case 'Fuel Cap (L)': val = bike.fuel_capacity_liters; break;
        case 'Weight (kg/2)': val = bike.wet_weight_kg / 2; break;
        case 'CC / 10': val = bike.engine_cc / 10; break;
      }
      row[`bike${idx}`] = val;
    });
    return row;
  });

  const barData = bikes.map(bike => ({
    name: `${bike.brand} ${bike.model}`,
    'HP': bike.power_hp,
    'KMPL': bike.fuel_economy_kmpl,
  }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
      <div className="glass p-6 rounded-2xl">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <i className="fas fa-chart-pie text-blue-500"></i>
          Performance Radar
        </h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData}>
              <PolarGrid stroke="#475569" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={false} axisLine={false} />
              {bikes.map((bike, idx) => (
                <Radar
                  key={idx}
                  name={`${bike.brand} ${bike.model}`}
                  dataKey={`bike${idx}`}
                  stroke={COLORS[idx % COLORS.length]}
                  fill={COLORS[idx % COLORS.length]}
                  fillOpacity={0.4}
                />
              ))}
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass p-6 rounded-2xl">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <i className="fas fa-gas-pump text-green-500"></i>
          Efficiency vs. Power
        </h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <XAxis dataKey="name" stroke="#94a3b8" tick={false} />
              <YAxis stroke="#94a3b8" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                itemStyle={{ color: '#f8fafc' }}
              />
              <Legend />
              <Bar dataKey="HP" fill="#3b82f6" />
              <Bar dataKey="KMPL" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
