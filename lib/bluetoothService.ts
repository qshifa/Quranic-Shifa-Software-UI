// /lib/bluetoothService.ts
// FIX: Import Web Bluetooth API typings from types.ts to resolve compilation errors.
import { BluetoothDevice, BluetoothRemoteGATTServer, BluetoothRemoteGATTCharacteristic } from '../types';

class BluetoothService {
    private device: BluetoothDevice | null = null;
    private server: BluetoothRemoteGATTServer | null = null;
    private characteristic: BluetoothRemoteGATTCharacteristic | null = null;

    // Standard Bluetooth service for serial port profile (SPP) over BLE
    private primaryServiceUUID: string = '000018f0-0000-1000-8000-00805f9b34fb';
    // The characteristic used to write data to the printer
    private writeCharacteristicUUID: string = '00002af1-0000-1000-8000-00805f9b34fb';

    public async connect(): Promise<BluetoothDevice> {
        if (!navigator.bluetooth) {
            throw new Error('Web Bluetooth is not supported by your browser. Please use Chrome or Edge on a compatible device.');
        }

        if (this.device && this.device.gatt?.connected) {
            return this.device;
        }

        try {
            this.device = await navigator.bluetooth.requestDevice({
                filters: [{ services: [this.primaryServiceUUID] }],
                acceptAllDevices: false,
            });

            if (!this.device || !this.device.gatt) {
                throw new Error('No device selected or GATT server not available.');
            }

            this.server = await this.device.gatt.connect();
            const service = await this.server.getPrimaryService(this.primaryServiceUUID);
            this.characteristic = await service.getCharacteristic(this.writeCharacteristicUUID);
            
            this.device.addEventListener('gattserverdisconnected', this.onDisconnected);

            return this.device;
        } catch (error: any) {
            console.error('Bluetooth connection failed:', error);
            this.disconnect();
            if (error.name === 'NotFoundError') {
                throw new Error('কোনো ডিভাইস নির্বাচন করা হয়নি।');
            }
            if (error.name === 'NotSupportedError') {
                 throw new Error('ব্লুটুথ অ্যাডাপ্টার পাওয়া যায়নি। আপনার ডিভাইসে ব্লুটুথ চালু আছে কিনা তা পরীক্ষা করুন।');
            }
            if (error.name === 'NotAllowedError') {
                throw new Error('ব্লুটুথ ব্যবহারের অনুমতি দেওয়া হয়নি।');
            }
            throw new Error(error.message || 'একটি অজানা ব্লুটুথ ত্রুটি ঘটেছে।');
        }
    }

    public disconnect(): void {
        if (this.device) {
            this.device.removeEventListener('gattserverdisconnected', this.onDisconnected);
            if (this.device.gatt?.connected) {
                this.device.gatt.disconnect();
            }
        }
        this.device = null;
        this.server = null;
        this.characteristic = null;
    }

    private onDisconnected = (): void => {
        // Handle unexpected disconnects
        this.disconnect();
    }
    
    public async print(data: Uint8Array): Promise<void> {
        if (!this.characteristic) {
            throw new Error('Printer not connected or characteristic not found.');
        }

        // Bluetooth LE has a limit on the amount of data that can be sent at once (MTU size).
        // We chunk the data to ensure it's sent reliably. 512 is a safe chunk size.
        const chunkSize = 512;
        for (let i = 0; i < data.length; i += chunkSize) {
            const chunk = data.slice(i, i + chunkSize);
            await this.characteristic.writeValue(chunk);
        }
    }

    public isConnected(): boolean {
        return !!this.device && !!this.device.gatt?.connected;
    }
}

// Export a singleton instance of the service
export const bluetoothService = new BluetoothService();