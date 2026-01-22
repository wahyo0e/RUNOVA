
import { Reward } from './types';

export const POINTS_PER_KM = 50;

export const AVAILABLE_REWARDS: Reward[] = [
  {
    id: 'telkomsel-1',
    name: 'Telkomsel 10k Pulsa',
    description: 'Instant credit for your Telkomsel number.',
    cost: 200,
    type: 'credit',
    value: '10.000',
    icon: 'fa-mobile-screen',
    color: '#ed1c24' // Telkomsel Red
  },
  {
    id: 'indosat-1',
    name: 'Indosat 2GB Data',
    description: 'Freedom Internet 2GB for Indosat Ooredoo Hutchison.',
    cost: 150,
    type: 'data',
    value: '2GB',
    icon: 'fa-wifi',
    color: '#ffcc00' // Indosat Yellow
  },
  {
    id: 'xl-1',
    name: 'XL Axiata 50k Pulsa',
    description: 'Balance top-up for XL and Axis users.',
    cost: 950,
    type: 'credit',
    value: '50.000',
    icon: 'fa-phone-volume',
    color: '#0053a0' // XL Blue
  },
  {
    id: 'smartfren-1',
    name: 'Smartfren 10GB Data',
    description: 'Unlimited 4G/5G data for 30 days.',
    cost: 800,
    type: 'data',
    value: '10GB',
    icon: 'fa-bolt',
    color: '#e6007e' // Smartfren Pink
  },
  {
    id: 'tri-1',
    name: 'Tri (3) 1GB AON',
    description: 'Always On data package with long validity.',
    cost: 100,
    type: 'data',
    value: '1GB',
    icon: 'fa-network-wired',
    color: '#000000' // Tri Black
  }
];
