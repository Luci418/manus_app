import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Search, Plus, Edit, Eye, Phone, Mail, MapPin, Upload, Navigation } from 'lucide-react'

const CustomerManagement = () => {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    zip_code: '',
    latitude: '',
    longitude: '',
    property_image_url: '',
    service_entrance_image_url: '',
    optical_node_id: ''
  })
  const [propertyImageFile, setPropertyImageFile] = useState(null)
  const [serviceImageFile, setServiceImageFile] = useState(null)
  const [isGettingLocation, setIsGettingLocation] = useState(false)

  useEffect(() => {
    fetchCustomers()
  }, [])

  const fetchCustomers = async () => {
    try {
      const response = await fetch('/api/customers')
      if (response.ok) {
        const data = await response.json()
        setCustomers(data.customers || [])
      }
    } catch (error) {
      console.error('Error fetching customers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const url = selectedCustomer ? `/api/customers/${selectedCustomer.id}` : '/api/customers'
      const method = selectedCustomer ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        fetchCustomers()
        setIsDialogOpen(false)
        resetForm()
      }
    } catch (error) {
      console.error('Error saving customer:', error)
    }
  }

  const resetForm = () => {
    setFormData({
      first_name: '',
      last_name: '',
      email: '',
      phone_number: '',
      address_line1: '',
      address_line2: '',
      city: '',
      state: '',
      zip_code: '',
      latitude: '',
      longitude: '',
      property_image_url: '',
      service_entrance_image_url: '',
      optical_node_id: ''
    })
    setSelectedCustomer(null)
    setPropertyImageFile(null)
    setServiceImageFile(null)
  }

  // Get current location using browser geolocation
  const getCurrentLocation = () => {
    setIsGettingLocation(true)
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            latitude: position.coords.latitude.toString(),
            longitude: position.coords.longitude.toString()
          }))
          setIsGettingLocation(false)
        },
        (error) => {
          console.error('Error getting location:', error)
          alert('Unable to get current location. Please check your browser permissions.')
          setIsGettingLocation(false)
        }
      )
    } else {
      alert('Geolocation is not supported by this browser.')
      setIsGettingLocation(false)
    }
  }

  // Geocode address to get coordinates
  const geocodeAddress = async () => {
    const address = `${formData.address_line1}, ${formData.city}, ${formData.state} ${formData.zip_code}`
    if (!address.trim()) {
      alert('Please fill in the address fields first.')
      return
    }

    setIsGettingLocation(true)
    try {
      // Using a free geocoding service (you can replace with Google Maps API if needed)
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`)
      const data = await response.json()
      
      if (data && data.length > 0) {
        setFormData(prev => ({
          ...prev,
          latitude: parseFloat(data[0].lat).toString(),
          longitude: parseFloat(data[0].lon).toString()
        }))
      } else {
        alert('Address not found. Please check the address or use current location.')
      }
    } catch (error) {
      console.error('Error geocoding address:', error)
      alert('Error finding address coordinates.')
    } finally {
      setIsGettingLocation(false)
    }
  }

  // Handle file upload
  const handleFileUpload = async (file, type) => {
    if (!file) return null

    // Create a data URL for the image (in a real app, you'd upload to a server)
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        resolve(e.target.result)
      }
      reader.readAsDataURL(file)
    })
  }

  // Handle form submission with file uploads
  const handleSubmitWithFiles = async (e) => {
    e.preventDefault()
    try {
      let updatedFormData = { ...formData }

      // Handle property image upload
      if (propertyImageFile) {
        const propertyImageUrl = await handleFileUpload(propertyImageFile, 'property')
        updatedFormData.property_image_url = propertyImageUrl
      }

      // Handle service entrance image upload
      if (serviceImageFile) {
        const serviceImageUrl = await handleFileUpload(serviceImageFile, 'service')
        updatedFormData.service_entrance_image_url = serviceImageUrl
      }

      const url = selectedCustomer ? `/api/customers/${selectedCustomer.id}` : '/api/customers'
      const method = selectedCustomer ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedFormData),
      })

      if (response.ok) {
        fetchCustomers()
        setIsDialogOpen(false)
        resetForm()
      }
    } catch (error) {
      console.error('Error saving customer:', error)
    }
  }

  const handleEdit = (customer) => {
    setSelectedCustomer(customer)
    setFormData({
      first_name: customer.first_name,
      last_name: customer.last_name,
      email: customer.email,
      phone_number: customer.phone_number || '',
      address_line1: customer.address_line1,
      address_line2: customer.address_line2 || '',
      city: customer.city,
      state: customer.state,
      zip_code: customer.zip_code,
      latitude: customer.latitude || '',
      longitude: customer.longitude || '',
      property_image_url: customer.property_image_url || '',
      service_entrance_image_url: customer.service_entrance_image_url || '',
      optical_node_id: customer.optical_node_id || ''
    })
    setIsDialogOpen(true)
  }

  const filteredCustomers = customers.filter(customer =>
    customer.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone_number?.includes(searchTerm)
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Customer Management</h2>
          <p className="text-gray-600">Manage your cable TV subscribers</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="w-4 h-4 mr-2" />
              Add Customer
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {selectedCustomer ? 'Edit Customer' : 'Add New Customer'}
              </DialogTitle>
              <DialogDescription>
                {selectedCustomer ? 'Update customer information' : 'Enter customer details to create a new account'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmitWithFiles} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="first_name">First Name</Label>
                  <Input
                    id="first_name"
                    value={formData.first_name}
                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="last_name">Last Name</Label>
                  <Input
                    id="last_name"
                    value={formData.last_name}
                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="phone_number">Phone Number</Label>
                <Input
                  id="phone_number"
                  value={formData.phone_number}
                  onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="address_line1">Address Line 1</Label>
                <Input
                  id="address_line1"
                  value={formData.address_line1}
                  onChange={(e) => setFormData({ ...formData, address_line1: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="address_line2">Address Line 2</Label>
                <Input
                  id="address_line2"
                  value={formData.address_line2}
                  onChange={(e) => setFormData({ ...formData, address_line2: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="zip_code">ZIP Code</Label>
                  <Input
                    id="zip_code"
                    value={formData.zip_code}
                    onChange={(e) => setFormData({ ...formData, zip_code: e.target.value })}
                    required
                  />
                </div>
              </div>
              
              {/* Location Coordinates */}
              <div className="space-y-4">
                <Label>Location Coordinates</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="latitude">Latitude</Label>
                    <Input
                      id="latitude"
                      type="number"
                      step="any"
                      value={formData.latitude}
                      onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                      placeholder="e.g., 40.7128"
                      readOnly
                    />
                  </div>
                  <div>
                    <Label htmlFor="longitude">Longitude</Label>
                    <Input
                      id="longitude"
                      type="number"
                      step="any"
                      value={formData.longitude}
                      onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                      placeholder="e.g., -74.0060"
                      readOnly
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={getCurrentLocation}
                    disabled={isGettingLocation}
                    className="flex items-center gap-2"
                  >
                    <Navigation className="w-4 h-4" />
                    {isGettingLocation ? 'Getting Location...' : 'Use Current Location'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={geocodeAddress}
                    disabled={isGettingLocation}
                    className="flex items-center gap-2"
                  >
                    <MapPin className="w-4 h-4" />
                    {isGettingLocation ? 'Finding Address...' : 'Get from Address'}
                  </Button>
                </div>
              </div>
              
              {/* Property Images */}
              <div className="space-y-4">
                <Label>Property Images</Label>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <Label htmlFor="property_image">Property Front View</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="property_image"
                        type="file"
                        accept="image/*"
                        onChange={(e) => setPropertyImageFile(e.target.files[0])}
                        className="flex-1"
                      />
                      <Upload className="w-4 h-4 text-gray-400" />
                    </div>
                    {propertyImageFile && (
                      <p className="text-sm text-gray-600 mt-1">
                        Selected: {propertyImageFile.name}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="service_image">Service Entrance</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="service_image"
                        type="file"
                        accept="image/*"
                        onChange={(e) => setServiceImageFile(e.target.files[0])}
                        className="flex-1"
                      />
                      <Upload className="w-4 h-4 text-gray-400" />
                    </div>
                    {serviceImageFile && (
                      <p className="text-sm text-gray-600 mt-1">
                        Selected: {serviceImageFile.name}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Network Infrastructure */}
              <div>
                <Label htmlFor="optical_node_id">Optical Node (Optional)</Label>
                <Input
                  id="optical_node_id"
                  value={formData.optical_node_id}
                  onChange={(e) => setFormData({ ...formData, optical_node_id: e.target.value })}
                  placeholder="Select or enter optical node ID"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {selectedCustomer ? 'Update Customer' : 'Add Customer'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search customers by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Customer Table */}
      <Card>
        <CardHeader>
          <CardTitle>Customers ({filteredCustomers.length})</CardTitle>
          <CardDescription>
            All registered customers and their information
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading customers...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{customer.full_name}</div>
                        <div className="text-sm text-muted-foreground">ID: {customer.id.slice(0, 8)}...</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center text-sm">
                          <Mail className="w-3 h-3 mr-1" />
                          {customer.email}
                        </div>
                        {customer.phone_number && (
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Phone className="w-3 h-3 mr-1" />
                            {customer.phone_number}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-start text-sm">
                        <MapPin className="w-3 h-3 mr-1 mt-0.5 flex-shrink-0" />
                        <div>
                          {customer.address_line1}<br />
                          {customer.city}, {customer.state} {customer.zip_code}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-green-600 border-green-600">
                        Active
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(customer)}
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Eye className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {!loading && filteredCustomers.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No customers found. Add your first customer to get started.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default CustomerManagement

