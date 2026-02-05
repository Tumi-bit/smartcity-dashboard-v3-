import React from "react";
import { Dropdown, Space, Button, Checkbox, MenuProps } from "antd";
import {
  CarOutlined,
  CoffeeOutlined,
  EnvironmentOutlined,
  TeamOutlined,
  AppstoreOutlined,
  TrophyOutlined,
  DownOutlined,
  ShopOutlined,
  FireOutlined,
  SmileOutlined,
  BankOutlined,
} from "@ant-design/icons";
import "./layerControl.scss";

interface LayerControlProps {
  activeLayers: string[];
  setActiveLayers: (layers: string[]) => void;
}

const LayerControl: React.FC<LayerControlProps> = ({
  activeLayers,
  setActiveLayers,
}) => {
  const handleToggle = (layer: string) => {
    if (layer === "none") {
      setActiveLayers([]);
      return;
    }
    if (activeLayers.includes(layer)) {
      setActiveLayers(activeLayers.filter((l) => l !== layer));
    } else {
      setActiveLayers([...activeLayers, layer]);
    }
  };

  // Mobility dropdown
  const mobilityItems: MenuProps["items"] = [
    {
      key: "none",
      label: (
        <Checkbox
          checked={activeLayers.length === 0}
          onChange={() => handleToggle("none")}
        >
          <EnvironmentOutlined /> None
        </Checkbox>
      ),
    },
    {
      key: "bike_stations",
      label: (
        <Checkbox
          checked={activeLayers.includes("bike_stations")}
          onChange={() => handleToggle("bike_stations")}
        >
          <EnvironmentOutlined /> Next Bike Sharing Stations
        </Checkbox>
      ),
    },
    {
      key: "car_sharing",
      label: (
        <Checkbox
          checked={activeLayers.includes("car_sharing")}
          onChange={() => handleToggle("car_sharing")}
        >
          <CarOutlined /> Car Sharing Stations
        </Checkbox>
      ),
    },
    {
      key: "dott_bikes",
      label: (
        <Checkbox
          checked={activeLayers.includes("dott_bikes")}
          onChange={() => handleToggle("dott_bikes")}
        >
          <BankOutlined /> Dott Bikes
        </Checkbox>
      ),
    },
    {
      key: "dott_scooters",
      label: (
        <Checkbox
          checked={activeLayers.includes("dott_scooters")}
          onChange={() => handleToggle("dott_scooters")}
        >
          <CarOutlined /> Dott Scooters
        </Checkbox>
      ),
    },
  ];

  //district items
  const districtItems: MenuProps["items"] = [
    {
      key: "berlin_districts",
      label: (
        <Checkbox
          checked={activeLayers.includes("berlin_districts")}
          onChange={() => handleToggle("berlin_districts")}
        >
          <EnvironmentOutlined /> Berlin Districts
        </Checkbox>
      ),
    },
    {
      key: "none",
      label: (
        <Checkbox
          checked={activeLayers.includes("none_districts")}
          onChange={() => handleToggle("none_districts")}
        >
          <EnvironmentOutlined /> None
        </Checkbox>
      ),
    },
  ];
  const environmentItems: MenuProps["items"] = [
    {
      key: "air_pm25",
      label: (
        <Checkbox
          checked={activeLayers.includes("air_pm25")}
          onChange={() => handleToggle("air_pm25")}
        >
          <EnvironmentOutlined /> PM25
        </Checkbox>
      ),
    },
    {
      key: "air_no2",
      label: (
        <Checkbox
          checked={activeLayers.includes("air_no2")}
          onChange={() => handleToggle("air_no2")}
        >
          <EnvironmentOutlined /> No2
        </Checkbox>
      ),
    },
    {
      key: "none",
      label: (
        <Checkbox
          checked={activeLayers.includes("none_air")}
          onChange={() => handleToggle("none_air")}
        >
          <EnvironmentOutlined /> None
        </Checkbox>
      ),
    },
  ];

  return (
    <div className="floating-layer-menu">
      <Space direction="horizontal" size="middle" align="center">
        <Dropdown menu={{ items: mobilityItems }} placement="top">
          <Button icon={<CarOutlined />}>
            Mobility <DownOutlined />
          </Button>
        </Dropdown>

        <Dropdown menu={{ items: districtItems }} placement="top">
          <Button icon={<EnvironmentOutlined />}>
            Berlin Districts <DownOutlined />
          </Button>
        </Dropdown>
        <Dropdown menu={{ items: environmentItems }} placement="top">
          <Button icon={<EnvironmentOutlined />}>
            Air Quality <DownOutlined />
          </Button>
        </Dropdown>
      </Space>
    </div>
  );
};

export default LayerControl;
