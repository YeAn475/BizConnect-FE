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
import { RequireCompany } from './RequireCompany'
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

          {
            path: '/company',
            element: (
              <RequireCompany>
                <CompanyInfoPage />
              </RequireCompany>
            ),
          },
          { path: '/company/directory', element: <CompanyDirectoryPage /> },
          {
            path: '/company/connections',
            element: (
              <RequireCompany>
                <RequirePermission permission="manageCompany">
                  <ConnectionsPage />
                </RequirePermission>
              </RequireCompany>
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

          {
            path: '/schedules',
            element: (
              <RequireCompany>
                <ScheduleCalendarPage />
              </RequireCompany>
            ),
          },
          {
            path: '/schedules/new',
            element: (
              <RequireCompany>
                <ScheduleFormPage />
              </RequireCompany>
            ),
          },
          {
            path: '/schedules/:scheduleNo',
            element: (
              <RequireCompany>
                <ScheduleDetailPage />
              </RequireCompany>
            ),
          },
          {
            path: '/schedules/:scheduleNo/edit',
            element: (
              <RequireCompany>
                <ScheduleFormPage />
              </RequireCompany>
            ),
          },

          { path: '/inquiries', element: <InquiryListPage /> },
          { path: '/inquiries/new', element: <InquiryFormPage /> },
          { path: '/inquiries/:inquiryNo', element: <InquiryDetailPage /> },

          {
            path: '/buyer',
            element: (
              <RequireCompany>
                <SupplierListPage />
              </RequireCompany>
            ),
          },
          {
            path: '/buyer/suppliers',
            element: (
              <RequireCompany>
                <SupplierListPage />
              </RequireCompany>
            ),
          },
          {
            path: '/buyer/suppliers/:supplierCompanyNo',
            element: (
              <RequireCompany>
                <SupplierProductListPage />
              </RequireCompany>
            ),
          },
          {
            path: '/buyer/suppliers/:supplierCompanyNo/:productNo',
            element: (
              <RequireCompany>
                <BuyerProductDetailPage />
              </RequireCompany>
            ),
          },
          {
            path: '/buyer/orders',
            element: (
              <RequireCompany>
                <BuyerOrderListPage />
              </RequireCompany>
            ),
          },
          {
            path: '/buyer/orders/new',
            element: (
              <RequireCompany>
                <BuyerOrderCreatePage />
              </RequireCompany>
            ),
          },
          {
            path: '/buyer/orders/:orderNo',
            element: (
              <RequireCompany>
                <BuyerOrderDetailPage />
              </RequireCompany>
            ),
          },

          {
            path: '/supplier',
            element: (
              <RequireCompany>
                <ProductListPage />
              </RequireCompany>
            ),
          },
          {
            path: '/supplier/products',
            element: (
              <RequireCompany>
                <ProductListPage />
              </RequireCompany>
            ),
          },
          {
            path: '/supplier/products/new',
            element: (
              <RequireCompany>
                <RequirePermission permission="createProduct">
                  <ProductCreatePage />
                </RequirePermission>
              </RequireCompany>
            ),
          },
          {
            path: '/supplier/products/:productNo',
            element: (
              <RequireCompany>
                <ProductDetailPage />
              </RequireCompany>
            ),
          },
          {
            path: '/supplier/assignments',
            element: (
              <RequireCompany>
                <RequirePermission permission="manageAssignments">
                  <SupplierAssignmentsListPage />
                </RequirePermission>
              </RequireCompany>
            ),
          },
          {
            path: '/supplier/assignments/:buyerCompanyNo',
            element: (
              <RequireCompany>
                <RequirePermission permission="manageAssignments">
                  <SupplierAssignmentDetailPage />
                </RequirePermission>
              </RequireCompany>
            ),
          },
          {
            path: '/supplier/orders',
            element: (
              <RequireCompany>
                <SupplierOrderListPage />
              </RequireCompany>
            ),
          },
          {
            path: '/supplier/orders/:orderNo',
            element: (
              <RequireCompany>
                <SupplierOrderDetailPage />
              </RequireCompany>
            ),
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
