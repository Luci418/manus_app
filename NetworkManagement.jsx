import React, { useState, useEffect } from 'react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog'
import { Badge } from '../components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { MapPin, Wifi, AlertTriangle, Wrench, Plus, Search, ExternalLink } from 'lucide-react'

const NetworkManagement = () => {
  const [nodes, setNodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedNode, setSelectedNode] = useState(null)
  const [formData, setFormData] = useState({
    node_name: '',
    node_type: 'optical_node',
    location_name: '',
    latitude: '',
    longitude: '',
    frequency_range: '',
    max_capacity: '',
    current_load: '',
    status: 'active',
    parent_node_id: ''
  })

  useEffect(() => {
    fetchNodes()
  }, [])

  const fetchNodes = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/optical-nodes')
      const data = await response.json()
      setNodes(data)
    } catch (error) {
      console.error('Error fetching nodes:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const url = selectedNode 
        ? `http://localhost:5000/api/optical-nodes/${selectedNode.id}`
        : 'http://localhost:5000/api/optical-nodes'
      
      const method = selectedNode ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          max_capacity: formData.max_capacity ? parseInt(formData.max_capacity) : null,
          current_load: formData.current_load ? parseInt(formData.current_load) : 0,
          latitude: formData.latitude ? parseFloat(formData.latitude) : null,
          longitude: formData.longitude ? parseFloat(formData.longitude) : null
        }),
      })

      if (response.ok) {
        await fetchNodes()
        setIsDialogOpen(false)
        resetForm()
      }
    } catch (error) {
      console.error('Error saving node:', error)
    }
  }

  const resetForm = () => {
    setFormData({
      node_name: '',
      node_type: 'optical_node',
      location_name: '',
      latitude: '',
      longitude: '',
      frequency_range: '',
      max_capacity: '',
      current_load: '',
      status: 'active',
      parent_node_id: ''
    })
    setSelectedNode(null)
  }

  const handleEdit = (node) => {
    setSelectedNode(node)
    setFormData({
      node_name: node.node_name,
      node_type: node.node_type,
      location_name: node.location_name,
      latitude: node.latitude || '',
      longitude: node.longitude || '',
      frequency_range: node.frequency_range || '',
      max_capacity: node.max_capacity || '',
      current_load: node.current_load || '',
      status: node.status,
      parent_node_id: node.parent_node_id || ''
    })
    setIsDialogOpen(true)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'maintenance': return 'bg-yellow-100 text-yellow-800'
      case 'offline': return 'bg-red-100 text-red-800'
      case 'faulty': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getCapacityColor = (percentage) => {
    if (percentage > 90) return 'text-red-600'
    if (percentage > 75) return 'text-yellow-600'
    return 'text-green-600'
  }

  const filteredNodes = nodes.filter(node =>
    node.node_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    node.location_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    node.node_type?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Network Infrastructure</h2>
          <p className="text-gray-600">Manage optical nodes, amplifiers, and network equipment</p>
        </div>
        <Button onClick={() => { resetForm(); setIsDialogOpen(true) }} className="bg-purple-600 hover:bg-purple-700">
          <Plus className="w-4 h-4 mr-2" />
          Add Node
        </Button>
      </div>

      {/* Network Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Nodes</CardTitle>
            <Wifi className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{nodes.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Nodes</CardTitle>
            <div className="h-2 w-2 bg-green-500 rounded-full"></div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {nodes.filter(n => n.status === 'active').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overloaded</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {nodes.filter(n => n.is_overloaded).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Maintenance Due</CardTitle>
            <Wrench className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {nodes.filter(n => n.needs_maintenance).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <Input
          placeholder="Search nodes by name, location, or type..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Nodes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredNodes.map((node) => (
          <Card key={node.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{node.node_name}</CardTitle>
                  <CardDescription>{node.location_name}</CardDescription>
                </div>
                <Badge className={getStatusColor(node.status)}>
                  {node.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Type:</span>
                <span className="font-medium capitalize">{node.node_type.replace('_', ' ')}</span>
              </div>
              
              {node.max_capacity && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Capacity:</span>
                  <span className={`font-medium ${getCapacityColor(node.capacity_percentage)}`}>
                    {node.current_load}/{node.max_capacity} ({node.capacity_percentage.toFixed(1)}%)
                  </span>
                </div>
              )}
              
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Customers:</span>
                <span className="font-medium">{node.customer_count}</span>
              </div>
              
              {node.frequency_range && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Frequency:</span>
                  <span className="font-medium">{node.frequency_range}</span>
                </div>
              )}
              
              <div className="flex justify-between items-center pt-2">
                <div className="flex space-x-2">
                  {node.google_maps_url && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(node.google_maps_url, '_blank')}
                    >
                      <MapPin className="w-3 h-3 mr-1" />
                      Map
                    </Button>
                  )}
                  <Button size="sm" variant="outline" onClick={() => handleEdit(node)}>
                    Edit
                  </Button>
                </div>
                {(node.is_overloaded || node.needs_maintenance) && (
                  <div className="flex space-x-1">
                    {node.is_overloaded && (
                      <AlertTriangle className="w-4 h-4 text-red-500" title="Overloaded" />
                    )}
                    {node.needs_maintenance && (
                      <Wrench className="w-4 h-4 text-yellow-500" title="Maintenance Due" />
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredNodes.length === 0 && (
        <div className="text-center py-8">
          <Wifi className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No network nodes found</h3>
          <p className="text-gray-500 mb-4">Create your first network node to start managing infrastructure.</p>
          <Button onClick={() => { resetForm(); setIsDialogOpen(true) }}>
            <Plus className="w-4 h-4 mr-2" />
            Create First Node
          </Button>
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedNode ? 'Edit Network Node' : 'Add New Network Node'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="node_name">Node Name</Label>
                <Input
                  id="node_name"
                  value={formData.node_name}
                  onChange={(e) => setFormData({ ...formData, node_name: e.target.value })}
                  placeholder="e.g., NODE-001, AMP-MAIN-ST"
                  required
                />
              </div>
              <div>
                <Label htmlFor="node_type">Node Type</Label>
                <select
                  id="node_type"
                  value={formData.node_type}
                  onChange={(e) => setFormData({ ...formData, node_type: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                >
                  <option value="optical_node">Optical Node</option>
                  <option value="amplifier">Amplifier</option>
                  <option value="hub">Hub</option>
                  <option value="headend">Headend</option>
                </select>
              </div>
            </div>
            
            <div>
              <Label htmlFor="location_name">Location Name</Label>
              <Input
                id="location_name"
                value={formData.location_name}
                onChange={(e) => setFormData({ ...formData, location_name: e.target.value })}
                placeholder="e.g., Main Street Junction, Downtown Hub"
                required
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="latitude">Latitude (Optional)</Label>
                <Input
                  id="latitude"
                  type="number"
                  step="any"
                  value={formData.latitude}
                  onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                  placeholder="e.g., 40.7128"
                />
              </div>
              <div>
                <Label htmlFor="longitude">Longitude (Optional)</Label>
                <Input
                  id="longitude"
                  type="number"
                  step="any"
                  value={formData.longitude}
                  onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                  placeholder="e.g., -74.0060"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="max_capacity">Max Capacity</Label>
                <Input
                  id="max_capacity"
                  type="number"
                  value={formData.max_capacity}
                  onChange={(e) => setFormData({ ...formData, max_capacity: e.target.value })}
                  placeholder="Maximum customers"
                />
              </div>
              <div>
                <Label htmlFor="current_load">Current Load</Label>
                <Input
                  id="current_load"
                  type="number"
                  value={formData.current_load}
                  onChange={(e) => setFormData({ ...formData, current_load: e.target.value })}
                  placeholder="Current customers"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="frequency_range">Frequency Range</Label>
                <Input
                  id="frequency_range"
                  value={formData.frequency_range}
                  onChange={(e) => setFormData({ ...formData, frequency_range: e.target.value })}
                  placeholder="e.g., 5-1002 MHz"
                />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <select
                  id="status"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="active">Active</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="offline">Offline</option>
                  <option value="faulty">Faulty</option>
                </select>
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
                {selectedNode ? 'Update Node' : 'Create Node'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default NetworkManagement

