const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const restApp = require('./rest');
const schema = require('./graphql/schema');
const resolvers = require('./graphql/resolvers');

const PORT = 3000;

const app = express();

// REST API
app.use('/api', restApp);

// GraphQL API
app.use('/graphql', graphqlHTTP({
  schema: schema,
  rootValue: resolvers,
  graphiql: true,
  customFormatErrorFn: (error) => ({
    message: error.message,
    locations: error.locations,
    path: error.path
  })
}));

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Mini E-Learning Platform API Gateway',
    rest: '/api',
    graphql: '/graphql',
    health: '/api/health'
  });
});

app.listen(PORT, () => {
  console.log(`API Gateway running on http://localhost:${PORT}`);
  console.log(`REST API: http://localhost:${PORT}/api`);
  console.log(`GraphQL: http://localhost:${PORT}/graphql`);
});