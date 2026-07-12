require('dotenv').config();
const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');
const bcrypt = require('bcrypt');

const User = require('../models/User');
const Department = require('../models/Department');
const Category = require('../models/Category');
const Asset = require('../models/Asset');
const BookingResource = require('../models/BookingResource');
const Booking = require('../models/Booking');
const MaintenanceRequest = require('../models/MaintenanceRequest');
const AuditCampaign = require('../models/AuditCampaign');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for Seeding');
  } catch (error) {
    console.error('Connection Error', error);
    process.exit(1);
  }
};

const seedDatabase = async () => {
  await connectDB();

  console.log('Clearing database...');
  await Promise.all([
    User.deleteMany(),
    Department.deleteMany(),
    Category.deleteMany(),
    Asset.deleteMany(),
    BookingResource.deleteMany(),
    Booking.deleteMany(),
    MaintenanceRequest.deleteMany(),
    AuditCampaign.deleteMany()
  ]);

  console.log('Creating Users...');
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('Demo@123', salt);

  const admin = await User.create({
    firstName: 'System', lastName: 'Admin', email: 'admin@assetflow.com',
    password: hashedPassword, role: 'ADMIN', status: 'ACTIVE', employeeId: 'EMP-001'
  });

  const manager = await User.create({
    firstName: 'Asset', lastName: 'Manager', email: 'manager@assetflow.com',
    password: hashedPassword, role: 'MANAGER', status: 'ACTIVE', employeeId: 'EMP-002'
  });

  const deptHead = await User.create({
    firstName: 'Dept', lastName: 'Head', email: 'head@assetflow.com',
    password: hashedPassword, role: 'MANAGER', status: 'ACTIVE', employeeId: 'EMP-003'
  });

  const employee = await User.create({
    firstName: 'John', lastName: 'Employee', email: 'employee@assetflow.com',
    password: hashedPassword, role: 'EMPLOYEE', status: 'ACTIVE', employeeId: 'EMP-004'
  });

  console.log('Creating Departments...');
  const itDept = await Department.create({ name: 'IT Infrastructure', code: 'IT-01', description: 'Manages technology', headOfDepartment: deptHead._id, isActive: true });
  const hrDept = await Department.create({ name: 'Human Resources', code: 'HR-01', description: 'Manages people', headOfDepartment: deptHead._id, isActive: true });

  console.log('Creating Categories...');
  const laptopCat = await Category.create({ name: 'Laptops', code: 'LPT', description: 'Workstations', isActive: true });
  const furnitureCat = await Category.create({ name: 'Furniture', code: 'FURN', description: 'Office Equipment', isActive: true });

  console.log('Creating Assets...');
  const assets = [];
  for (let i = 0; i < 25; i++) {
    assets.push(await Asset.create({
      assetId: `AST-${faker.string.alphanumeric(6).toUpperCase()}`,
      name: faker.commerce.productName(),
      tagNumber: `TAG-${faker.string.alphanumeric(6).toUpperCase()}`,
      category: i < 15 ? laptopCat._id : furnitureCat._id,
      department: i < 12 ? itDept._id : hrDept._id,
      status: i < 18 ? 'AVAILABLE' : (i < 20 ? 'ALLOCATED' : 'MAINTENANCE'),
      purchaseDate: faker.date.past(),
      purchasePrice: faker.commerce.price({ min: 500, max: 2500 }),
      allocatedTo: (i >= 18 && i < 20) ? employee._id : null
    }));
  }

  console.log('Creating Booking Resources...');
  const room = await BookingResource.create({
    resourceId: 'RES-001',
    name: 'Boardroom A',
    type: 'MEETING_ROOM',
    capacity: 20,
    department: itDept._id,
    location: 'Floor 5',
    available: true,
    status: 'ACTIVE'
  });

  console.log('Creating Audit Campaign...');
  await AuditCampaign.create({
    title: 'Q3 IT Infrastructure Audit',
    description: 'Verify all IT assets on Floor 5',
    department: itDept._id,
    createdBy: admin._id,
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    status: 'IN_PROGRESS',
    totalAssets: 12,
    progress: 25
  });

  console.log('Seed Complete! Use admin@assetflow.com / Demo@123 to login.');
  process.exit();
};

seedDatabase();
