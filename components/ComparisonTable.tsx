
import React, { useState } from 'react';
import { MotorcycleSpecs } from '../types';

interface ComparisonTableProps {
  bikes: MotorcycleSpecs[];
  onRemove: (index: number) => void;
  onYearChange: (index: number, newYear: number) => void;
  updatingIndex: number | null;
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({ bikes, onRemove, onYearChange, updatingIndex }) => {
  if (bikes.length === 0) {
    return (
      <div className="text-center py-20 glass rounded-3xl mt-8">
        <div className="text-6xl text-slate-700 mb-4">
          <i className="fas fa-motorcycle"></i>
        </div>
        <h2 className="text-2xl font-semibold text-slate-400">Search and add bikes to compare specs</h2>
        <p className="text-slate-500 mt-2">Example: "Ducati Panigale V4 2024" or "Honda CB500X 2022"</p>
      </div>
    );
  }

  const rows = [
    { label: 'Year', key: 'year', interactive: true },
    { label: 'Category', key: 'category' },
    { label: 'Engine Size', key: 'engine_cc', unit: 'cc' },
    { label: 'Power', key: 'power_hp', unit: 'HP' },
    { label: 'Torque', key: 'torque_nm', unit: 'Nm' },
    { label: 'Fuel Economy', key: 'fuel_economy_kmpl', unit: 'km/l' },
    { label: 'Wet Weight', key: 'wet_weight_kg', unit: 'kg' },
    { label: 'Seat Height', key: 'seat_height_mm', unit: 'mm' },
    { label: 'Fuel Capacity', key: 'fuel_capacity_liters', unit: 'L' },
    { label: 'Top Speed', key: 'top_speed_kmh', unit: 'km/h' },
    { label: 'Transmission', key: 'transmission' },
    { label: 'Brakes (Front)', key: 'front_brakes' },
    { label: 'Price (Est.)', key: 'estimated_price_usd', unit: '$' },
  ];

  return (
    <div className="overflow-x-auto mt-8 rounded-2xl glass border border-slate-700/50">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-700">
            <th className="p-6 text-slate-400 font-medium bg-slate-800/50 w-48">Spec \ Model</th>
            {bikes.map((bike, idx) => (
              <th key={idx} className={`p-6 min-w-[220px] border-l border-slate-700 transition-opacity duration-300 ${updatingIndex === idx ? 'opacity-50' : 'opacity-100'}`}>
                <div className="flex justify-between items-start">
                  <div className="relative">
                    {updatingIndex === idx && (
                      <div className="absolute -left-8 top-1">
                        <i className="fas fa-sync fa-spin text-blue-500 text-xs"></i>
                      </div>
                    )}
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-xl font-bold text-blue-400 leading-tight">{bike.brand}</h3>
                      {bike.source === 'database' ? (
                        <span className="text-[9px] bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded border border-green-500/30 font-bold uppercase tracking-wider">
                          Verified
                        </span>
                      ) : (
                        <span className="text-[9px] bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/30 font-bold uppercase tracking-wider">
                          AI
                        </span>
                      )}
                    </div>
                    <p className="text-lg font-semibold text-slate-200">{bike.model}</p>
                  </div>
                  <button 
                    onClick={() => onRemove(idx)}
                    className="text-slate-500 hover:text-red-500 transition-colors"
                  >
                    <i className="fas fa-times-circle text-xl"></i>
                  </button>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIdx) => (
            <tr key={rowIdx} className="border-b border-slate-700/50 hover:bg-slate-800/30 transition-colors">
              <td className="p-6 font-medium text-slate-400 bg-slate-800/20">{row.label}</td>
              {bikes.map((bike, colIdx) => {
                const val = (bike as any)[row.key];
                
                if (row.interactive && row.key === 'year') {
                  return (
                    <td key={colIdx} className="p-6 border-l border-slate-700 text-slate-200">
                       <div className="flex items-center gap-2 group">
                        <input
                          type="number"
                          defaultValue={val}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              onYearChange(colIdx, parseInt((e.target as HTMLInputElement).value));
                              (e.target as HTMLInputElement).blur();
                            }
                          }}
                          onBlur={(e) => {
                            const newYear = parseInt(e.target.value);
                            if (newYear !== val) {
                              onYearChange(colIdx, newYear);
                            }
                          }}
                          className="w-20 bg-slate-900/50 border border-slate-700 rounded-lg px-2 py-1 text-blue-400 font-bold focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                        />
                        <i className="fas fa-history text-[10px] text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity"></i>
                       </div>
                    </td>
                  );
                }

                return (
                  <td key={colIdx} className={`p-6 border-l border-slate-700 text-slate-200 transition-all duration-300 ${updatingIndex === colIdx ? 'blur-[1px] opacity-60' : ''}`}>
                    <span className="font-semibold">{val || 'N/A'}</span>
                    {row.unit && val && <span className="text-xs text-slate-500 ml-1 font-normal">{row.unit}</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
