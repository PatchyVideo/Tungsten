import { ApolloClient, createHttpLink, InMemoryCache } from '@apollo/client/core'
import { API_BASE } from '@/apis/request'

// HTTP connection to the API
const httpLink = createHttpLink({
  // Requests stay same-origin and are proxied /be in dev (Vite) and in
  // production (the deployment's reverse proxy).
  uri: `${API_BASE}/gql/graphql`,
  credentials: 'include',
})

// Cache implementation
const cache = new InMemoryCache()

// Create the apollo client
export const apolloClient = new ApolloClient({
  link: httpLink,
  // connectToDevTools: true,
  devtools: {
    enabled: true,
  },
  cache,
})
