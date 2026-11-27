import { createBrowserRouter } from 'react-router-dom'
import { AppShell } from './AppShell'
import { AuthLayout } from './AuthLayout'
import { RequireAuth } from './RequireAuth'
import { RootErrorBoundary } from './RootErrorBoundary'

import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { LoginPage } from '@/features/auth/LoginPage'
import { SignupPage } from '@/features/auth/SignupPage'

import { ProfilePage } from '@/features/profile/ProfilePage'

import { CompanyInfoPage } from '@/features/company/CompanyInfoPage'
import { CompanyDirectoryPage } from '@/features/company/CompanyDirectoryPage'
import { ConnectionsPage } from '@/features/company/ConnectionsPage'
import { CompanyRequestPage } from '@/features/company/CompanyRequestPage'

import { AlarmListPage } from '@/features/alarm/AlarmListPage'

import { FriendListPage } from '@/features/friend/FriendListPage'
import { FriendSearchPage } from '@/features/friend/FriendSearchPage'
import { FriendRequestsPage } from '@/features/friend/FriendRequestsPage'
import { FriendDetailPage } from '@/features/friend/FriendDetailPage'

import { ChatLayout } from '@/features/chat/ChatLayout'
import { RequirePermission } from './RequirePermission'
import { ChatEmptyState } from '@/features/chat/ChatEmptyState'
import { ChatroomDetailPage } from '@/features/chat/ChatroomDetailPage'

import { NoticeListPage } from '@/features/notice/NoticeListPage'
import { NoticeDetailPage } from '@/features/notice/NoticeDetailPage'
import { NoticeFormPage } from '@/features/notice/NoticeFormPage'

import { ScheduleCalendarPage } from '@/features/schedule/ScheduleCalendarPage'
import { ScheduleDetailPage } from '@/features/schedule/ScheduleDetailPage'
import { ScheduleFormPage } from '@/features/schedule/ScheduleFormPage'

import { InquiryListPage } from '@/features/inquiry/InquiryListPage'
import { InquiryDetailPage } from '@/features/inquiry/InquiryDetailPage'
import { InquiryFormPage } from '@/features/inquiry/InquiryFormPage'

import { SupplierListPage } from '@/features/cart/buyer/SupplierListPage'
import { SupplierProductListPage } from '@/features/cart/buyer/SupplierProductListPage'
import { BuyerProductDetailPage } from '@/features/cart/buyer/BuyerProductDetailPage'
import { BuyerOrderListPage } from '@/features/order/buyer/BuyerOrderListPage'
import { BuyerOrderCreatePage } from '@/features/order/buyer/BuyerOrderCreatePage'
import { BuyerOrderDetailPage } from '@/features/order/buyer/BuyerOrderDetailPage'

import { ProductListPage } from '@/features/product/ProductListPage'
import { ProductCreatePage } from '@/features/product/ProductCreatePage'
import { ProductDetailPage } from '@/features/product/ProductDetailPage'
import { SupplierAssignmentsListPage } from '@/features/cart/supplier/SupplierAssignmentsListPage'
import { SupplierAssignmentDetailPage } from '@/features/cart/supplier/SupplierAssignmentDetailPage'
import { SupplierOrderListPage } from '@/features/order/supplier/SupplierOrderListPage'
import { SupplierOrderDetailPage } from '@/features/order/supplier/SupplierOrderDetailPage'

import { NotFoundPage } from '@/features/misc/NotFoundPage'

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    errorElement: <RootErrorBoundary />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignupPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    errorElement: <RootErrorBoundary />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: '/profile', element: <ProfilePage /> },

          { path: '/company', element: <CompanyInfoPage /> },
          { path: '/company/directory', element: <CompanyDirectoryPage /> },
          {
            path: '/company/connections',
            element: (
              <RequirePermission permission="manageCompany">
                <ConnectionsPage />
              </RequirePermission>
            ),
          },
          { path: '/company/request', element: <CompanyRequestPage /> },

          { path: '/alarms', element: <AlarmListPage /> },

          { path: '/friends', element: <FriendListPage /> },
          { path: '/friends/search', element: <FriendSearchPage /> },
          { path: '/friends/requests', element: <FriendRequestsPage /> },
          { path: '/friends/:userNo', element: <FriendDetailPage /> },

          {
            path: '/chat',
            element: <ChatLayout />,
            children: [
              { index: true, element: <ChatEmptyState /> },
              { path: ':chatroomNo', element: <ChatroomDetailPage /> },
            ],
          },

          { path: '/notices', element: <NoticeListPage /> },
          {
            path: '/notices/new',
            element: (
              <RequirePermission permission="manageNotice">
                <NoticeFormPage />
              </RequirePermission>
            ),
          },
          { path: '/notices/:noticeNo', element: <NoticeDetailPage /> },
          {
            path: '/notices/:noticeNo/edit',
            element: (
              <RequirePermission permission="manageNotice">
                <NoticeFormPage />
              </RequirePermission>
            ),
          },

          { path: '/schedules', element: <ScheduleCalendarPage /> },
          { path: '/schedules/new', element: <ScheduleFormPage /> },
          { path: '/schedules/:scheduleNo', element: <ScheduleDetailPage /> },
          { path: '/schedules/:scheduleNo/edit', element: <ScheduleFormPage /> },

          { path: '/inquiries', element: <InquiryListPage /> },
          { path: '/inquiries/new', element: <InquiryFormPage /> },
          { path: '/inquiries/:inquiryNo', element: <InquiryDetailPage /> },

          { path: '/buyer', element: <SupplierListPage /> },
          { path: '/buyer/suppliers', element: <SupplierListPage /> },
          { path: '/buyer/suppliers/:supplierCompanyNo', element: <SupplierProductListPage /> },
          { path: '/buyer/suppliers/:supplierCompanyNo/:productNo', element: <BuyerProductDetailPage /> },
          { path: '/buyer/orders', element: <BuyerOrderListPage /> },
          { path: '/buyer/orders/new', element: <BuyerOrderCreatePage /> },
          { path: '/buyer/orders/:orderNo', element: <BuyerOrderDetailPage /> },

          { path: '/supplier', element: <ProductListPage /> },
          { path: '/supplier/products', element: <ProductListPage /> },
          {
            path: '/supplier/products/new',
            element: (
              <RequirePermission permission="createProduct">
                <ProductCreatePage />
              </RequirePermission>
            ),
          },
          { path: '/supplier/products/:productNo', element: <ProductDetailPage /> },
          {
            path: '/supplier/assignments',
            element: (
              <RequirePermission permission="manageAssignments">
                <SupplierAssignmentsListPage />
              </RequirePermission>
            ),
          },
          {
            path: '/supplier/assignments/:buyerCompanyNo',
            element: (
              <RequirePermission permission="manageAssignments">
                <SupplierAssignmentDetailPage />
              </RequirePermission>
            ),
          },
          { path: '/supplier/orders', element: <SupplierOrderListPage /> },
          { path: '/supplier/orders/:orderNo', element: <SupplierOrderDetailPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
