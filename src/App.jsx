import React, { useState, useMemo } from 'react';
import { Table, Button, Space, Modal, Form, Input, InputNumber, message, Popconfirm, Tag, Row, Col, Card, Select } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined, FilterOutlined } from '@ant-design/icons';

const App = () => {
  const [data, setData] = useState([
    {
      key: '1',
      name: 'Krishna',
      age: 23,
      address: 'Chandigarh University',
      status: 'Active',
    },
    {
      key: '2',
      name: 'piyush',
      age: 24,
      address: 'CU B3-409',
      status: 'Active',
    },
    {
      key: '3',
      name: 'Hitesh',
      age: 24,
      address: 'Kharar',
      status: 'Inactive',
    },
    {
      key: '4',
      name: 'Shivansh',
      age: 23,
      address: 'Bangalore',
      status: 'Active',
    },
  ]);

  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();
  const [filterForm] = Form.useForm();

  // Advanced Filters
  const [filters, setFilters] = useState({
    nameSearch: '',
    ageOperator: '>=',
    ageValue: null,
  });

  // Apply filters to data
  const filteredData = useMemo(() => {
    return data.filter(item => {
      // Name filter (like search)
      if (filters.nameSearch && !item.name.toLowerCase().includes(filters.nameSearch.toLowerCase())) {
        return false;
      }

      // Age filter with operator
      if (filters.ageValue !== null && filters.ageValue !== undefined) {
        switch (filters.ageOperator) {
          case '=':
            if (item.age !== filters.ageValue) return false;
            break;
          case '>=':
            if (item.age < filters.ageValue) return false;
            break;
          case '<=':
            if (item.age > filters.ageValue) return false;
            break;
          case '>':
            if (item.age <= filters.ageValue) return false;
            break;
          case '<':
            if (item.age >= filters.ageValue) return false;
            break;
          default:
            break;
        }
      }

      return true;
    });
  }, [data, filters]);

  // Handle row selection
  const rowSelection = {
    selectedRowKeys,
    onChange: (keys) => {
      setSelectedRowKeys(keys);
      console.log('Selected rows:', keys);
    },
    selections: [
      Table.SELECTION_ALL,
      Table.SELECTION_INVERT,
      Table.SELECTION_NONE,
    ],
  };

  // Handle delete action
  const handleDelete = (key) => {
    const newData = data.filter(item => item.key !== key);
    setData(newData);
    message.success('Record deleted successfully!');
  };

  // Handle bulk delete
  const handleBulkDelete = () => {
    const newData = data.filter(item => !selectedRowKeys.includes(item.key));
    setData(newData);
    setSelectedRowKeys([]);
    message.success(`${selectedRowKeys.length} record(s) deleted!`);
  };

  // Handle edit modal
  const showEditModal = (record) => {
    setEditingRecord(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  // Handle new record modal
  const showAddModal = () => {
    setEditingRecord(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  // Handle modal submit
  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      
      if (editingRecord) {
        // Update existing record
        const newData = data.map(item =>
          item.key === editingRecord.key ? { ...item, ...values } : item
        );
        setData(newData);
        message.success('Record updated successfully!');
      } else {
        // Add new record
        const newRecord = {
          key: Date.now().toString(),
          ...values,
          status: 'Active',
        };
        setData([...data, newRecord]);
        message.success('Record added successfully!');
      }
      
      setIsModalOpen(false);
      form.resetFields();
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  const handleModalCancel = () => {
    setIsModalOpen(false);
    form.resetFields();
  };

  // Handle filter change
  const handleFilterChange = (changedValues, allValues) => {
    setFilters({
      nameSearch: allValues.nameSearch || '',
      ageOperator: allValues.ageOperator || '>=',
      ageValue: allValues.ageValue || null,
    });
  };

  // Reset filters
  const handleResetFilters = () => {
    filterForm.resetFields();
    setFilters({
      nameSearch: '',
      ageOperator: '>=',
      ageValue: null,
    });
  };

  // Define columns
  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      sortDirections: ['descend', 'ascend'],
    },
    {
      title: 'Age',
      dataIndex: 'age',
      key: 'age',
      sorter: (a, b) => a.age - b.age,
    },
    {
      title: 'Address',
      dataIndex: 'address',
      key: 'address',
      responsive: ['md'],
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'Active' ? 'green' : 'red'}>
          {status}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => showEditModal(record)}
          >
            Edit
          </Button>
          <Popconfirm
            title="Delete Record"
            description="Are you sure you want to delete this record?"
            onConfirm={() => handleDelete(record.key)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="danger" size="small" icon={<DeleteOutlined />}>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Advanced Filters */}
      <Card style={{ marginBottom: '20px' }} title={<><FilterOutlined /> Advanced Filters</>}>
        <Form
          form={filterForm}
          layout="horizontal"
          onValuesChange={handleFilterChange}
        >
          <Row gutter={16}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label="Name (Like)"
                name="nameSearch"
                style={{ marginBottom: 0 }}
              >
                <Input 
                  placeholder="Search name..." 
                  allowClear
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label="Age Operator"
                name="ageOperator"
                style={{ marginBottom: 0 }}
              >
                <Select>
                  <Select.Option value="=">Equal (=)</Select.Option>
                  <Select.Option value=">=">{'>'}= Greater or Equal</Select.Option>
                  <Select.Option value="<=">{'\u003c'}= Less or Equal</Select.Option>
                  <Select.Option value=">">{'>'}
 Greater Than</Select.Option>
                  <Select.Option value="<">{'\u003c'} Less Than</Select.Option>
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label="Age Value"
                name="ageValue"
                style={{ marginBottom: 0 }}
              >
                <InputNumber 
                  min={1} 
                  max={120} 
                  placeholder="Enter age"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={6} style={{ display: 'flex', alignItems: 'flex-end' }}>
              <Button 
                onClick={handleResetFilters}
                block
              >
                Reset Filters
              </Button>
            </Col>
          </Row>
        </Form>
      </Card>

      {/* Action Buttons */}
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={showAddModal}
        >
          Add New Record
        </Button>
        
        {selectedRowKeys.length > 0 && (
          <Popconfirm
            title="Delete Selected Records"
            description={`Are you sure you want to delete ${selectedRowKeys.length} record(s)?`}
            onConfirm={handleBulkDelete}
            okText="Yes"
            cancelText="No"
          >
            <Button type="danger">
              Delete Selected ({selectedRowKeys.length})
            </Button>
          </Popconfirm>
        )}
        
        <span style={{ color: '#666', paddingTop: '8px' }}>
          Total: {filteredData.length} records
        </span>
      </div>

      {/* Table */}
      <Table
        columns={columns}
        dataSource={filteredData}
        rowSelection={rowSelection}
        pagination={{ pageSize: 5 }}
        bordered
        size="middle"
        scroll={{ x: true }}
      />

      {/* Edit/Add Modal */}
      <Modal
        title={editingRecord ? 'Edit Record' : 'Add New Record'}
        open={isModalOpen}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        okText={editingRecord ? 'Update' : 'Add'}
      >
        <Form
          form={form}
          layout="vertical"
          autoComplete="off"
        >
          <Form.Item
            label="Name"
            name="name"
            rules={[{ required: true, message: 'Please enter a name!' }]}
          >
            <Input placeholder="Enter full name" />
          </Form.Item>

          <Form.Item
            label="Age"
            name="age"
            rules={[{ required: true, message: 'Please enter age!' }]}
          >
            <InputNumber min={1} max={120} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="Address"
            name="address"
            rules={[{ required: true, message: 'Please enter an address!' }]}
          >
            <Input placeholder="Enter address" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default App;