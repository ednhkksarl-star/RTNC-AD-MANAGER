"use client";

import { Drawer, Form, InputNumber, Upload, Button, Alert } from "antd";
import { Upload as UploadIcon } from "lucide-react";
import { useState, useEffect } from "react";

type BookingDrawerProps = {
  open: boolean;
  onClose: () => void;
  slotLabel: string;
  slotId: string | null;
  basePrice: number;
  hourCoefficient?: number;
  onReserve: (payload: { slotId: string; durationSec: number; file?: File }) => Promise<void>;
};

export default function BookingDrawer({
  open,
  onClose,
  slotLabel,
  slotId,
  basePrice,
  hourCoefficient = 1,
  onReserve,
}: BookingDrawerProps) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [durationSec, setDurationSec] = useState(30);

  useEffect(() => {
    if (open) setDurationSec(30);
  }, [open]);

  const handleSubmit = async () => {
    if (!slotId) return;
    const values = await form.validateFields();
    setLoading(true);
    try {
      await onReserve({
        slotId,
        durationSec: values.duration_sec,
        file: file ?? undefined,
      });
      form.resetFields();
      setFile(null);
      setUploadProgress(0);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const estimatedPrice = (basePrice * hourCoefficient * (durationSec || 0)) / 30;

  return (
    <Drawer
      title="Réserver le créneau"
      placement="right"
      width={420}
      onClose={onClose}
      open={open}
      footer={
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Annuler</Button>
          <Button type="primary" loading={loading} onClick={handleSubmit}>
            Réserver (Prix: {estimatedPrice.toFixed(0)} $)
          </Button>
        </div>
      }
    >
      <Alert
        message={slotLabel}
        description="Uploadez votre spot et indiquez la durée. Le prix est calculé automatiquement."
        type="info"
        className="mb-4"
      />
      <Form
        form={form}
        layout="vertical"
        initialValues={{ duration_sec: 30 }}
        onValuesChange={(_, v) => setDurationSec(v.duration_sec ?? 30)}
      >
        <Form.Item
          name="duration_sec"
          label="Durée (secondes)"
          rules={[{ required: true }, { type: "number", min: 15, max: 120 }]}
        >
          <InputNumber min={15} max={120} step={5} className="w-full" />
        </Form.Item>
        <Form.Item label="Fichier vidéo/audio" htmlFor="booking-file-upload">
          <Upload
            id="booking-file-upload"
            maxCount={1}
            beforeUpload={(f) => {
              setFile(f);
              setUploadProgress(100);
              return false;
            }}
            onRemove={() => {
              setFile(null);
              setUploadProgress(0);
            }}
          >
            <Button icon={<UploadIcon size={16} />}>Sélectionner un fichier</Button>
          </Upload>
          {uploadProgress > 0 && (
            <div className="mt-2 h-2 w-full overflow-hidden rounded bg-gray-700">
              <div
                className="h-full bg-[#0056b3] transition-all"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}
        </Form.Item>
      </Form>
      <p className="text-xs text-white/50">
        Prix de base: {basePrice} $ × coefficient {hourCoefficient} = {(basePrice * hourCoefficient).toFixed(0)} $/30s.
      </p>
    </Drawer>
  );
}
