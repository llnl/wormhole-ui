import m from 'mithril';
import { Component } from '../Component';
import RouteTable from './RoutesPage/RouteTable';
import PageHeader from '../shared/PageHeader';

class RoutesPage extends Component {
  protected render(): m.Children {
    return [<PageHeader title="Routes" />, <RouteTable />];
  }
}

export default RoutesPage;
