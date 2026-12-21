from rest_framework.pagination import PageNumberPagination


class ServicePaginator(PageNumberPagination):
    page_size = 8
    page_query_param = 'page'

class ReviewPaginator(PageNumberPagination):
    page_size = 10

class BookingPaginator(PageNumberPagination):
    page_size = 10

class PaymentPaginator(PageNumberPagination):
    page_size = 10