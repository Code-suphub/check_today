import React from 'react';
import { Device } from '../types';

interface DeviceCardProps {
  device: Device;
  onClick: () => void;
}

export const DeviceCard: React.FC<DeviceCardProps> = ({ device, onClick }) => {
  const getPowerRange = (device: Device): string => {
    // 根据设备类型返回常见功率范围
    const powerRanges: Record<string, string> = {
      'air_conditioner_fixed': '1000-3500W',
      'air_conditioner_inverter': '800-3200W',
      'refrigerator': '0.5-1.2kWh/天',
      'electric_fan': '30-75W',
      'electric_heater': '800-2000W',
      'electric_blanket': '60-150W',
      'water_heater': '6000-12000W',
      'rice_cooker': '400-1200W',
      'induction_cooker': '1800-3500W',
      'microwave': '700-1200W',
      'electric_oven': '1500-3000W',
      'washing_machine': '500-2000W',
      'vacuum_cleaner': '1000-2500W',
      'robot_vacuum': '20-50W',
      'television': '80-300W',
      'computer': '300-800W',
      'laptop': '45-120W',
      'router': '5-20W',
      'electric_car': '15-25kWh/100km',
      'electric_bike': '800-1500Wh/100km',
      'electric_scooter': '250-800W',
      'home_charger': '3.5-22kW',
      'fast_charger': '50-350kW',
      'led_tube': '10-36W',
      'led_downlight': '5-20W',
      'led_spotlight': '3-15W',
      'central_air': '10-500kW',
      'vrf_system': '5-100kW',
      'three_phase_motor': '0.5-500kW',
      'welding_machine': '3-20kW',
      'air_compressor': '5-200kW',
      'smartphone': '5-100W',
      'tablet': '10-30W',
    };
    
    return powerRanges[device.id] || '待定';
  };

  return (
    <div 
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md hover:border-blue-200 transition-all duration-200 cursor-pointer group"
      onClick={onClick}
    >
      <div className="flex flex-col items-center text-center space-y-3">
        <div className="text-3xl group-hover:scale-110 transition-transform duration-200">
          {device.icon}
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 text-sm mb-1">
            {device.name}
          </h3>
          <p className="text-xs text-gray-500">
            {getPowerRange(device)}
          </p>
        </div>
      </div>
    </div>
  );
};